from kit import *
S=start(2000,300,40); n=1600; X,Y=xy(4,.6,n); v=Y/.3
Z=.03*np.sin(X*2.2)*.5+.016*np.sin(v*6+X*.8+.6*np.sin(X*1.7))*np.clip(1-np.abs(v),0,1)**.3+.010*np.sin(v*13-X*1.3)+.02*np.exp(-(X/.35)**2)*np.cos(v*16)
pin=1-.28*np.exp(-(X/.42)**2)
grid(X,Y*.70*pin+.012*np.sin(X*1.4),gf(Z,2)+.05,mat('s',lin('5b3222'),.30,0,Sheen_Weight=.2)); cam(4); area((-2,2,1.6),110,.7); area((2.4,1.2,1.2),40,.6); out('/home/claude/r/ribbon.png')
