import sqlite3,itertools,math

def closure(seed,f):
 x=set(seed)
 while True:
  old=x.copy()
  for a,b in f:
   if set(a)<=x:x.update(b)
  if x==old:return x

def keys(attrs,f):
 result=[]
 for n in range(1,len(attrs)+1):
  for k in itertools.combinations(attrs,n):
   if closure(k,f)==set(attrs) and not any(set(z)<=set(k) for z in result):result.append(''.join(k))
 return result
assert keys('ABC',[('A','B'),('B','C')])==['A']
assert keys('ABCD',[('A','B'),('B','C')])==['AD']
assert keys('ABC',[('AB','C'),('C','B')])==['AB','AC']
assert 'C' not in closure('AB',[('C','B')])
assert 'C' not in closure('B',[('A','B'),('A','C')])
db=sqlite3.connect(':memory:');db.execute('PRAGMA foreign_keys=ON');db.executescript('CREATE TABLE Department(did INTEGER PRIMARY KEY); CREATE TABLE Employee(eid INTEGER PRIMARY KEY,did INTEGER NOT NULL REFERENCES Department(did)); INSERT INTO Department VALUES(1),(2); INSERT INTO Employee VALUES(10,1),(11,1),(12,2);')
failed=[]
for name,sql in [('A','INSERT INTO Department VALUES(3)'),('B','DELETE FROM Employee WHERE eid=10'),('C','DELETE FROM Department WHERE did=1'),('D','UPDATE Employee SET did=3 WHERE eid=12'),('E','INSERT INTO Employee VALUES(13,2)')]:
 db.execute('SAVEPOINT trial')
 try:db.execute(sql)
 except sqlite3.IntegrityError:failed.append(name)
 finally:db.execute('ROLLBACK TO trial');db.execute('RELEASE trial')
assert failed==['C','D']
db.executescript('CREATE TABLE Teams(id TEXT); CREATE TABLE Emp(eid TEXT,tid TEXT); INSERT INTO Teams VALUES("T1"),("T2"),("T3"); INSERT INTO Emp VALUES("e1","T1"),("e2","T1"),("e3","T2");')
assert db.execute('SELECT t.id,COUNT(*),COUNT(e.eid) FROM Teams t LEFT JOIN Emp e ON t.id=e.tid GROUP BY t.id ORDER BY t.id').fetchall()==[('T1',2,2),('T2',1,1),('T3',1,0)]
assert db.execute('SELECT e.eid,e.tid,t.n FROM Emp e JOIN(SELECT tid,COUNT(*) AS n FROM Emp GROUP BY tid)t ON e.tid=t.tid ORDER BY e.eid').fetchall()==[('e1','T1',2),('e2','T1',2),('e3','T2',1)]
values=[10,10,20,40];assert [(sum(y>x for y in values),sum(y<x for y in values)) for x in values]==[(2,0),(2,0),(1,2),(0,3)]
assert max(p for p in range(1,50) if 20+8*p+12*(p-1)<=256)==12
assert max(p for p in range(1,50) if 16+8*p+12*(p-1)<=256)==12
assert (256-24-2*8)//20==10
pairs={('A','x'),('A','y'),('B','y'),('C','y')};assert len(pairs)+len({a for a,b in pairs})+len({b for a,b in pairs})+1==10
assert sum(m*n for m,n in [(10,2),(20,3),(50,5)])/10==33
assert (66-50)/8==2 and math.isclose((66-10)/80,.7)
print('PASS: constraint failures tested independently in isolated SQLite; SQL join/aggregation/tie results, candidate keys, projected dependency counterexamples, page capacity, sparse CUBE counts, weighted mean and preprocessing arithmetic verified.')
