"""Rebuild the offline historical data snapshot with Python 3 and curl."""
import json,subprocess,time,pathlib,concurrent.futures,datetime
folder=pathlib.Path(__file__).resolve().parents[1]
stocks={'sh000001':'上证指数','sh600519':'贵州茅台','sh601318':'中国平安','sz000001':'平安银行','sz000858':'五粮液','sh600036':'招商银行','sz000651':'格力电器','sh600030':'中信证券','sh601888':'中国中免','sz002594':'比亚迪','sh601857':'中国石油','sh601600':'中国铝业','sh600900':'长江电力','sz000725':'京东方Ａ','sh600276':'恒瑞医药','sz002415':'海康威视','sh600000':'浦发银行','sz002475':'立讯精密','sz300750':'宁德时代','sh601012':'隆基绿能','sz300059':'东方财富'}
listing={'sh601600':2007,'sh601318':2007,'sh601888':2009,'sz002594':2011,'sh601857':2007,'sz002415':2010,'sz002475':2010,'sz300750':2018,'sh601012':2012,'sz300059':2010}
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
(folder/'assets'/'market.js').write_text('const HISTORY='+json.dumps(records,ensure_ascii=False,separators=(',',':'))+';\n')
