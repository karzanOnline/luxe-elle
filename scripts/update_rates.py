"""生成 GitHub Pages 汇率快照。使用银行实际发布时间，定时刷新失败时保留上次部署。"""
from datetime import datetime, timedelta, timezone
import json
import os
from pathlib import Path
import re
import time
from urllib.parse import urlsplit
from urllib.request import Request, urlopen
from xml.etree import ElementTree

SOURCE = 'https://www.boc.cn/sourcedb/whpj/'
CODES = {'欧元': 'EUR', '日元': 'JPY', '港币': 'HKD', '美元': 'USD',
         '英镑': 'GBP', '韩国元': 'KRW', '瑞士法郎': 'CHF',
         '澳大利亚元': 'AUD', '澳门元': 'MOP', '林吉特': 'MYR',
         '丹麦克朗': 'DKK', '泰国铢': 'THB', '挪威克朗': 'NOK', '新西兰元': 'NZD'}
ECB = 'https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml'
CN_TIME = timezone(timedelta(hours=8))


def parse_rates(html):
    # Read the actual column heading, never silently switch bid/ask on a redesign.
    headers = re.findall(r'<th\b[^>]*>(.*?)</th>', html, re.S | re.I)
    headers = [re.sub(r'<[^>]+>|\s+', '', h) for h in headers]
    first = headers.index('货币名称')
    column = headers.index('现汇卖出价', first) - first
    if column != 3 or '100外币' not in html:
        raise ValueError('牌价单位或表头已变更')
    rates = {}
    for row in re.findall(r'<tr\b[^>]*>(.*?)</tr>', html, re.S | re.I):
        fields = [s.strip() for s in re.findall(r'<td\b[^>]*>(.*?)</td>', row, re.S | re.I)]
        if len(fields) < 7 or fields[0] not in CODES:
            continue
        if not re.fullmatch(r'[0-9]+(?:\.[0-9]+)?', fields[column]) or float(fields[column]) <= 0:
            raise ValueError('现汇卖出价缺失')
        published = datetime.strptime(fields[6], '%Y/%m/%d %H:%M:%S').replace(tzinfo=CN_TIME)
        code = CODES[fields[0]]
        if code not in rates or rates[code]['published'] < published.isoformat():
            rates[code] = {'raw': fields[column], 'published': published.isoformat()}
    if set(rates) != set(CODES.values()):
        raise ValueError('汇率表不完整')
    return rates


BANKS = (SOURCE, 'https://www.bankofchina.com/sourcedb/whpj/')
SITE = 'https://karzanonline.github.io/luxe-elle/rates.json'
OUTPUT = Path(__file__).resolve().parents[1] / 'public' / 'rates.json'
NUMBER = re.compile(r'[0-9]+(?:\.[0-9]+)?')


def read(url):
    request = Request(url, headers={'Cache-Control': 'no-cache'})
    with urlopen(request, timeout=12) as response:
        origin = urlsplit(response.url)
        if origin.scheme != 'https' or origin.hostname != urlsplit(url).hostname:
            raise ValueError('数据来源不符')
        data = response.read(1048577)
        if len(data) > 1048576:
            raise ValueError('超出预期数据大小')
        return data


def get_isk():
    daily = ElementTree.fromstring(read(ECB)).find(".//{*}Cube[@time]")
    if daily is None:
        raise ValueError('欧洲央行缺少日期')
    published = datetime.strptime(daily.attrib['time'], '%Y-%m-%d').date().isoformat()
    values = {el.attrib['currency']: el.attrib['rate'] for el in daily}
    cny, isk = values['CNY'], values['ISK']
    if any(not NUMBER.fullmatch(s) or float(s) <= 0 for s in (cny, isk)):
        raise ValueError('欧洲央行牌价无效')
    return dict(raw=float(cny) / float(isk) * 100, published=published,
                source=ECB, cny=cny, isk=isk)


def latest(snapshot):
    return min(snapshot['rates'][k]['published'] for k in CODES.values())


def previous():
    seed = json.loads(OUTPUT.read_text(encoding='utf-8'))
    try:
        live = json.loads(read(f'{SITE}?ts={int(time.time())}'))
        if (live['source'] in BANKS and live['basis'] == 100 and
                live['column'] == '现汇卖出价' and latest(live) >= latest(seed)):
            return live
    except (OSError, KeyError, TypeError, ValueError) as exc:
        print('无法读取上次的线上快照', exc)
        if os.getenv('GITHUB_EVENT_NAME') == 'schedule':
            raise
    return seed


def update(old):
    for url in BANKS:
        try:
            rates = parse_rates(read(url).decode('utf-8'))
            if any(v['published'] < old['rates'][k]['published'] for k, v in rates.items()):
                raise ValueError('收到旧版本的中行牌价')
            print('中行牌价', url, rates['EUR']['published'], len(rates), '种外币')
            break
        except (OSError, ValueError) as exc:
            print(url, exc)
    else:
        raise RuntimeError('未能获取完整的中行现汇卖出价')
    prior = old['rates'].get('ISK')
    try:
        quote = get_isk()
        if not prior or quote['published'] >= prior['published']:
            prior = quote
        print('欧洲央行报价', prior['published'])
    except (OSError, KeyError, ValueError, ElementTree.ParseError) as exc:
        print('::warning::欧洲央行报价暂不可用，保留上次报价及日期', exc)
    if prior:
        rates['ISK'] = prior
    return dict(source=url, basis=100, column='现汇卖出价', rates=rates,
                fetched=datetime.now(CN_TIME).isoformat(timespec='seconds'))


def main():
    old = previous()
    scheduled = os.getenv('GITHUB_EVENT_NAME') == 'schedule'
    try:
        new = update(old)
    except RuntimeError:
        if scheduled:
            raise
        print('::warning::本次使用已有快照', latest(old))
        new = old
    publish = not scheduled or old['rates'] != new['rates']
    if publish:
        OUTPUT.write_text(json.dumps(new, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    else:
        print('牌价及时间无变化，跳过重复发布')
    if os.getenv('GITHUB_OUTPUT'):
        with open(os.environ['GITHUB_OUTPUT'], 'a', encoding='utf-8') as out:
            print(f'publish={str(publish).lower()}', file=out)


if __name__ == '__main__':
    main()
