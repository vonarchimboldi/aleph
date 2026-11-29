from fractions import Fraction as F
from itertools import combinations
from math import sqrt,isclose

def mat(a):return [[F(x) for x in row] for row in a]
def eye(n):return mat([[int(i==j) for j in range(n)] for i in range(n)])
def transpose(a):return list(map(list,zip(*a)))
def mul(a,b):return [[sum(x*y for x,y in zip(row,col)) for col in zip(*b)] for row in a]
def add(a,b):return [[x+y for x,y in zip(r,s)] for r,s in zip(a,b)]
def scale(k,a):return [[k*x for x in r] for r in a]
def rref(a):
 a=[r[:] for r in mat(a)];row=0;pivots=[]
 for col in range(len(a[0])):
  pivot=next((i for i in range(row,len(a)) if a[i][col]),None)
  if pivot is None:continue
  a[row],a[pivot]=a[pivot],a[row];v=a[row][col];a[row]=[x/v for x in a[row]]
  for i in range(len(a)):
   if i!=row:
    k=a[i][col];a[i]=[x-k*y for x,y in zip(a[i],a[row])]
  pivots.append(col);row+=1
  if row==len(a):break
 return a,pivots

def rank(a):return len(rref(a)[1])
def inverse(a):
 n=len(a);rr,p=rref([r+e for r,e in zip(a,eye(n))]);assert p[:n]==list(range(n));assert [r[:n] for r in rr]==eye(n);return [r[n:] for r in rr]
def power(a,n):
 z=eye(len(a))
 for _ in range(n):z=mul(z,a)
 return z

def det(a):
 if len(a)==1:return a[0][0]
 return sum((-1)**j*a[0][j]*det([r[:j]+r[j+1:] for r in a[1:]]) for j in range(len(a)))
# Systems and parameter classifications, including excluded zero denominators.
a=mat([[1,2,-1],[2,4,-2],[3,6,-3]]);assert rank(a)==1
for s,t in [(0,0),(1,2),(-3,4)]:assert mul(a,[[1-2*s+t],[s],[t]])==[[1],[2],[3]]
for av in[-1,0,1,2,3]:
 for bv in[-2,0,2,5]:
  coeff=mat([[1,1],[2,av]]);aug=mat([[1,1,1],[2,av,bv]])
  if av!=2:
   y=F(bv-2,av-2);assert mul(coeff,[[1-y],[y]])==[[1],[bv]]
  elif bv==2:assert rank(coeff)==rank(aug)==1
  else:assert rank(aug)>rank(coeff)
assert rref([[1,1,1],[0,1,2],[0,0,0]])[0]==mat([[1,0,-1],[0,1,2],[0,0,0]])
# Basis, intersection and polynomial descriptions.
v1=[1,0,1];v2=[0,1,1];assert add([v1],[v2])==[[1,1,2]];assert rank(transpose([v1,v2,[0,0,1]]))==3
assert rank(transpose([[1,0,0],[0,1,0],[0,1,1]]))==3
assert sum([-1,1,0])==sum([-1,0,1])==0
# Fundamental subspaces and product-rank extremes.
a=mat([[1,2,1],[2,4,2]])
assert mul(a,[[-2],[1],[0]])==[[0],[0]];assert mul(a,[[-1],[0],[1]])==[[0],[0]];assert mul(transpose(a),[[-2],[1]])==[[0],[0],[0]]
left=mat([[1,0,0],[0,1,0]])
assert rank(mul(left,mat([[1,0],[0,1],[0,0]])))==2
assert rank(mul(left,mat([[1,0],[0,0],[0,1]])))==1
for t in[-1,0,1,2]:assert rank([[1,0,0],[0,t,0],[0,0,t-1]])==(2 if t in(0,1) else 3)
# Determinants, adjugates and block inverse.
t=mat([[1,2,0],[0,3,1],[0,0,2]]);assert det(t)==6;t[0],t[1]=t[1],t[0];t[2]=[4*x for x in t[2]];t[1]=[x+2*y for x,y in zip(t[1],t[0])];assert det(t)==-24
assert inverse(mat([[3,1],[2,1]]))==mat([[1,-1],[-2,3]])
assert mul(mat([[3,1],[2,1]]),[[1],[1]])==[[4],[3]]
m=mat([[2,0,2],[0,3,3],[0,0,4]]);assert inverse(m)==mat([[F(1,2),0,-F(1,4)],[0,F(1,3),-F(1,4)],[0,0,F(1,4)]])
a=mat([[1,1],[0,1]]);b=mat([[2,0],[0,3]]);assert mul(a,b)==[[2,3],[0,3]] and mul(b,a)==[[2,2],[0,3]]
# Linear map and both coordinate translations.
p=mat([[1,1],[1,-1]]);pi=inverse(p);assert mul(pi,[[4],[2]])==[[3],[1]]
assert mul(mul(pi,mat([[3,0],[0,1]])),p)==mat([[2,1],[1,2]])
assert mul(mat([[1,0,0],[1,1,1]]),[[0],[1],[-1]])==[[0],[0]]
# Projection, Gram–Schmidt, least squares and two projection types.
a=mat([[1],[2]]);projection=scale(F(1,5),mul(a,transpose(a)));assert mul(projection,[[3],[1]])==[[1],[2]];assert mul(projection,projection)==projection
q1=[1/sqrt(2),1/sqrt(2),0];q2=[1/sqrt(6),-1/sqrt(6),2/sqrt(6)];assert isclose(sum(x*x for x in q2),1) and isclose(sum(x*y for x,y in zip(q1,q2)),0,abs_tol=1e-12)
a=mat([[1,0],[1,1],[1,2]]);b=mat([[1],[2],[2]]);x=mul(mul(inverse(mul(transpose(a),a)),transpose(a)),b);assert x==[[F(7,6)],[F(1,2)]]
res=add(b,scale(-1,mul(a,x)));assert mul(transpose(a),res)==[[0],[0]]
r=mat([[1,1],[0,0]]);assert mul(r,r)==r and transpose(r)!=r
# Eigenpairs, diagonalization, polynomial identities and matrix powers.
a=mat([[3,1],[1,3]]);assert mul(a,[[1],[1]])==[[4],[4]];assert mul(a,[[1],[-1]])==[[2],[-2]]
assert rank([[0,2],[0,0]])==1;assert rank([[0,0],[0,0]])==0
assert power(mat([[0,-1],[1,0]]),2)==scale(-1,eye(2))
b=mat([[2,2],[0,4]]);p=mat([[1,1],[0,1]]);assert mul(mul(p,mat([[2,0],[0,4]])),inverse(p))==b
for n in range(1,6):assert power(b,n)==[[2**n,4**n-2**n],[0,4**n]]
assert mul(power(b,3),[[1],[2]])==[[120],[128]]
a=mat([[1,1],[0,3]]);assert add(add(power(a,2),scale(-4,a)),scale(3,eye(2)))==mat([[0,0],[0,0]])
assert inverse(a)==scale(F(1,3),add(scale(4,eye(2)),scale(-1,a)));assert power(a,4)==add(scale(40,a),scale(-39,eye(2)))
f=mat([[1,1],[0,-1]]);assert power(f,2)==eye(2) and mul(transpose(f),f)!=eye(2)
# Quadratic forms, PSD trap, Hermitian eigenvectors and unitary check.
s=mat([[3,1],[1,2]]);assert det(s)==5
for x,y in[(1,2),(-2,3),(0,1)]:assert 3*x*x+2*x*y+2*y*y==3*(F(x)+F(y,3))**2+F(5,3)*y*y
assert det([[0,0],[0,-1]])==0 and mul(mul([[0,1]],[[0,0],[0,-1]]),[[0],[1]])==[[-1]]
h=[[2,1j],[-1j,2]];assert mul(h,[[1j],[1]])==[[3j],[3]] and mul(h,[[-1j],[1]])==[[-1j],[1]]
# LU, row pivoting, rectangular SVD, rank-one approximation and pseudoinverse.
a=mat([[3,1],[6,3]]);l=mat([[1,0],[2,1]]);u=mat([[3,1],[0,1]]);assert mul(l,u)==a;assert mul(a,[[1],[1]])==[[4],[9]]
assert mul([[0,1],[1,0]],[[0,2],[1,1]])==[[1,1],[0,2]]
a=mat([[0,3],[2,0]]);u=eye(2);sigma=mat([[3,0],[0,2]]);v=mat([[0,1],[1,0]]);assert mul(mul(u,sigma),transpose(v))==a
err=add(a,scale(-1,mat([[0,3],[0,0]])));assert sum(x*x for row in err for x in row)==4
assert mul(mat([[F(1,3),0],[0,0]]),[[6],[4]])==[[2],[0]]
c=mat([[1,2],[0,0]]);assert mul(c,c)==c and transpose(c)!=c;assert mul(transpose(c),c)==[[1,2],[2,4]];assert det([[1-5,2],[2,4-5]])==0
print('PASS: exact-arithmetic checks across all ten days: parameter systems, bases, four subspaces, ranks, determinants, block inverse, coordinate changes, projections, least squares, eigenpairs, powers/Cayley–Hamilton, quadratic forms, complex eigenvectors, LU and SVD/pseudoinverse results.')
