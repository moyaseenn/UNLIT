import sys
c='''replies = ["soon", "7"]
while True:
    try:
        guests = int(replies.pop(0))
        break
    except ValueError:
        print("AGAIN")
print(guests)
'''
L=[]
def t(f,e,a):
  if f.f_code.co_filename!='<y>':return
  if e=='line':L.append(f.f_lineno)
  return t
k=compile(c,'<y>','exec')
sys.settrace(t);exec(k,{});sys.settrace(None);print(L)
