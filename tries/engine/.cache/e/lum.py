import sys; from PIL import Image; import numpy as np
def lum(f,boxes):
    a=np.asarray(Image.open(f).convert('RGB')).astype(float)
    return {n:round(float((a[b[1]:b[3],b[0]:b[2]]@[.2126,.7152,.0722]).mean()/2.55),1) for n,b in boxes.items()}
T=dict(planks=(700,430,760,470),frame=(520,560,560,620),ring=(600,470,700,490),keys=(830,625,1030,650),ground=(100,740,360,800),dial=(640,300,800,380),pad=(945,360,980,500))
R=dict(wall=(1200,450,1235,560),roof=(1200,200,1400,300),post=(945,400,960,480),ground=(700,625,900,655),kerb=(950,675,1060,695),kerbfront=(950,700,1060,725),quay=(900,750,1100,790),door=(1265,460,1350,540))
if __name__=='__main__': print(lum(sys.argv[1], T if sys.argv[2]=='t' else R))
