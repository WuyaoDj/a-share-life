"""Rebuild the offline historical data snapshot with Python 3 and curl."""
import json,subprocess,time,pathlib,concurrent.futures,datetime
folder=pathlib.Path(__file__).resolve().parents[1]
catalog=(folder/'assets'/'stocks.js').read_text().split('const STOCK_CATALOG=',1)[1]
entries=json.loads(catalog.strip().rstrip(';'))
stocks={'sh000001':'上证指数', **{entry[0]:entry[1] for entry in entries}}
assert len(stocks)==51
listing={'sh601600':2007,'sh601318':2007,'sh601888':2009,'sz002594':2011,'sh601857':2007,'sz002415':2010,'sz002475':2010,'sz300750':2018,'sh601012':2012,'sz300059':2010}
listing.update({entry[0]:entry[3]//10000 for entry in entries if len(entry)>3})
def history(code):
    rows=[]
    for yr in range(2004,2026,2):
        if yr+1<listing.get(code,0):continue
        url=f'https://web.ifzq.gtimg.cn/appstock/app/fqkline/get?param={code},day,{yr}-01-01,{yr+1}-12-31,640,'
        for attempt in range(4):
            try:
                result=json.loads(subprocess.check_output(['curl','--max-time','25','-fsSL',url]))
                data=result['data'][code]['day']
                assert data and data[0][0]>=str(yr) and data[-1][0]<str(yr+2)
                break
            except Exception as e:
                if attempt==3: raise RuntimeError((code,yr,e))
                time.sleep(attempt+1)
        for r in data:
            day,o,c,h,l,v=r[:6]
            info = next((x.get('FHcontent') for x in r[6:] if isinstance(x,dict) and x.get('cqr')==day),None)
            rows.append([int(day.replace('-','')), *[round(float(x)*100) for x in [o,c,h,l]],round(float(v))]+([info] if info else []))
        time.sleep(.12)
    assert all(i[0]<j[0] for i,j in zip(rows,rows[1:]))
    assert rows[-1][0]==20251231
    print(code,stocks[code],len(rows),rows[0][0],sum(len(r)>6 for r in rows),flush=True)
    return [code,stocks[code],rows]
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
    records=list(pool.map(history,stocks))
assert len(records[0][2])>5000
target=folder/'assets'/'market.js'
temporary=target.with_suffix('.tmp')
temporary.write_text('const HISTORY='+json.dumps(records,ensure_ascii=False,separators=(',',':'))+';\n')
temporary.replace(target)
