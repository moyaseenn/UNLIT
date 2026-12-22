import json,urllib.request,urllib.parse,sys
def get(u):
    import subprocess
    try: return json.loads(subprocess.run(['curl','-sS','-m','25',u],capture_output=True,text=True).stdout)
    except Exception as e: return {'err':str(e)}
names=["Human Resource Machine","7 Billion Humans","TIS-100","EXAPUNKS","SHENZHEN I/O","Opus Magnum","Turing Complete","The Farmer Was Replaced","Bitburner","Screeps: World","while True: learn()","Replicube","Baba Is You","Hacknet","Epistory - Typing Chronicles","CodeCombat","GRIS","Neva","Ori and the Will of the Wisps","Hollow Knight","Hollow Knight: Silksong","Sable","Return of the Obra Dinn","Journey","Gorogoa","Monument Valley 3","Planet of Lana","Hades II","Cuphead","OKAMI HD","Chicory: A Colorful Tale","Night in the Woods","Sayonara Wild Hearts","Celeste","Keeper","Hue","Mouse: P.I. For Hire","Planet of Lana II"]
for n in names:
    r=get("https://store.steampowered.com/api/storesearch/?cc=us&l=english&term="+urllib.parse.quote(n))
    it=(r.get('items') or [None])[0]
    if not it: print(n,'none',r.get('err'));continue
    i=it['id']
    q=get(f"https://store.steampowered.com/appreviews/{i}?json=1&language=all&purchase_type=all&num_per_page=0").get('query_summary',{})
    a=get(f"https://api.steampowered.com/ISteamUserStats/GetGlobalAchievementPercentagesForApp/v0002/?gameid={i}&format=json").get('achievementpercentages',{}).get('achievements',[])
    t=q.get('total_reviews') or 1
    print(n,'|',it['name'],i,'|',q.get('total_reviews'),round(100*q.get('total_positive',0)/t,1),'%|',[ (x['name'],round(float(x['percent']),1)) for x in a][:45])
