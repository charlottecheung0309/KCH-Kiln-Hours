import os,sys,subprocess,time,json,datetime,pty,fcntl,termios,struct,errno,hashlib,shlex
from pathlib import Path
# Capture an actual child terminal. All commands in the recording are invoked directly.
argv=sys.argv[1:]
assert argv[0]=='node' and argv[1] in ['analyst.cjs','boundary.cjs','booking.cjs','run.cjs','ledger.cjs']
dest=Path('evidence/review');idx=1+len(list(dest.glob('clip-*.json')))
master,slave=pty.openpty()
fcntl.ioctl(slave,termios.TIOCSWINSZ,struct.pack('HHHH',28,100,0,0))
start=time.time()
def stamp(t):return datetime.datetime.fromtimestamp(t,datetime.timezone.utc).isoformat(timespec='milliseconds')
p=subprocess.Popen(argv,stdin=subprocess.DEVNULL,stdout=slave,stderr=slave)
os.close(slave); chunks=[]
while True:
 try: b=os.read(master,16384)
 except OSError as e:
  if e.errno==errno.EIO:break
  raise
 if not b:break
 chunks.append([round(time.time()-start,4),'o',b.decode('utf8','replace')])
 sys.stdout.buffer.write(b);sys.stdout.buffer.flush()
os.close(master);rc=p.wait()
f=dest/('clip-%02d.json'%idx)
entry=dict(utc=stamp(start),argv=argv,command=shlex.join(argv),exitCode=rc,finishedUTC=stamp(time.time()),terminalChunks=chunks)
f.write_text(json.dumps(entry,indent=2,ensure_ascii=False)+'\n')
print(f,entry['utc'],'exit',rc);sys.exit(rc)
