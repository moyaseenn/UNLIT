import re,sys,subprocess,json
for i in sys.argv[1:]:
    s=subprocess.run(['curl','-sSL','-m','40',f'https://steamcommunity.com/stats/{i}/achievements/?l=english'],capture_output=True,text=True).stdout
    g=json.loads(subprocess.run(['curl','-sS',f'https://api.steampowered.com/ISteamUserStats/GetGlobalAchievementPercentagesForApp/v0002/?gameid={i}&format=json'],capture_output=True,text=True).stdout)['achievementpercentages']['achievements']
    d={m[0]:(m[1],m[2]) for m in re.findall(r'\\"api_name\\":\\"(.*?)\\",\\"name\\":\\"(.*?)\\",\\"description\\":\\"(.*?)\\",',s)}
    print('==',i,len(s),len(d))
    for x in g[:34]: print(x['percent'],x['name'],d.get(x['name']))
