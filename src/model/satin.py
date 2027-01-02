from kit import *; import sys
k=sys.argv[1]; S=start(1500,1100,40,False); n=1100; X,Y=xy(3,2.2,n); rng=np.random.default_rng(7 if k=='c' else 11)
# folds of a heavy satin: ridged waves whose direction drifts across the cloth
wx=noise(X.shape,170,2)*.11+noise(X.shape,70,4)*.020; wy=noise(X.shape,190,6)*.13
a=.62 if k=='c' else -.5; u=X*np.cos(a)+Y*np.sin(a)+wx+.18*np.sin(Y*1.3+1); 
def rid(t,p): s=np.sin(t); return np.sign(s)*np.abs(s)**p
Z=.100*rid(u*5.2+wy*3,.85)+.050*rid(u*10.5+wy*9+1,.9)+.016*np.sin(u*25+wy*30); Z*=.72+.35*np.tanh(noise(X.shape,150,9)); Z=gf(Z,3)
c=lin('4a271a') if k=='c' else lin('f3e6cf')
grid(X,Y,Z,mat('s',c,.30 if k=='c' else .36,0,Sheen_Weight=.25,Anisotropic=.5))
bpy.data.worlds['w'].node_tree.nodes['Background'].inputs[1].default_value=.55 if k=='c' else 1.0; cam(3); area((-2,2.2,1.7),110 if k=='c' else 66,.8); area((2.5,-1,1.0),30 if k=='c' else 16,.8,(1,.75,.5)); out(f'/home/claude/r/satin-{k}.png')
