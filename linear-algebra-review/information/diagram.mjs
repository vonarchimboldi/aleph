const ink = '#213842';
const jade = '#126357';
const brown = '#a44b2e';
const gray = '#58717b';

export function drawDiagram(canvas, kind) {
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f7faf7';
  ctx.fillRect(0, 0, 720, 270);
  ctx.font = '15px system-ui, sans-serif';
  const horizontalScale = ['composition','transpose'].includes(kind) ? 66 : 44;
  const x = a => 360 + horizontalScale*a;
  const y = a => 136 - 44*a;
  function path(points, color, width = 2, dash = []) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.beginPath();
    points.forEach(([a,b], i) => i === 0 ? ctx.moveTo(x(a),y(b)) : ctx.lineTo(x(a),y(b)));
    ctx.stroke();
    ctx.setLineDash([]);
  }
  function label(text, a, b, color = ink) {
    ctx.fillStyle=color;
    ctx.fillText(text,x(a),y(b));
  }
  function arrow([a,b],[c,d], color) {
    path([[a,b],[c,d]], color, 3);
    const angle=Math.atan2(y(d)-y(b),x(c)-x(a));
    ctx.fillStyle=color;
    ctx.beginPath();
    ctx.moveTo(x(c),y(d));
    for (const offset of [-.48,.48]) ctx.lineTo(x(c)-12*Math.cos(angle+offset),y(d)-12*Math.sin(angle+offset));
    ctx.closePath();
    ctx.fill();
  }
  function dot(a,b,color=jade) {
    ctx.beginPath();
    ctx.arc(x(a),y(b),4.8,0,Math.PI*2);
    ctx.fillStyle=color;
    ctx.fill();
  }
  function axes() {
    path([[-4.7,0],[4.7,0]], '#b3c2bd',1);
    path([[0,-2.7],[0,2.7]], '#b3c2bd',1);
  }
  function ellipse(a,b,angle) {
    return Array.from({length:121},(_,i)=>{
      const t=i*Math.PI/60, u=a*Math.cos(t), v=b*Math.sin(t);
      return [u*Math.cos(angle)-v*Math.sin(angle),u*Math.sin(angle)+v*Math.cos(angle)];
    });
  }

  switch (kind) {
    case 'map':
      axes();
      path([[-2.4,-2.4],[2.4,2.4]],jade);
      path([[-2.4,2.4],[2.4,-2.4]],brown,2,[6,5]);
      arrow([0,0],[1.65,1.65],jade);
      label('possible outputs',1.75,1.65,jade);
      label('erased input changes',1.25,-2.35,brown);
      return 'The map (a,b) ↦ (a+b,a+b) writes onto the green line and erases changes along the dashed line.';
    case 'composition':
      for (const [a,text] of [[-4.6,'Input x'],[-1.18,'B writes on a line'],[2.62,'A returns zero']]) label(text,a,.82);
      arrow([-3.23,0],[-1.5,0],gray);
      arrow([1.25,0],[2.5,0],gray);
      path([[-.85,-.75],[.85,.75]],brown,3,[5,4]);
      dot(3.35,0,brown);
      return 'The first map writes onto a line. If that line lies in the next map’s kernel, every input gives the same final output.';
    case 'outer':
      axes();
      arrow([0,0],[2.65,.4],brown);
      arrow([0,0],[1.2,2.1],jade);
      label('read with v',2.8,.53,brown);
      label('write along u',1.35,2,jade);
      return 'An outer product first measures vᵀx and then scales the output vector u by that number.';
    case 'transpose':
      path([[-4.7,1.4],[-1.6,1.4]],jade);
      path([[1.6,1.4],[4.7,1.4]],jade);
      arrow([-1.45,1.4],[1.45,1.4],jade);
      arrow([1.45,-.7],[-1.45,-.7],brown);
      label('input x',-3.6,1.75);
      label('output Ax',2.85,1.75);
      label('apply A',-.5,1.67,jade);
      label('use Aᵀ',-.55,-.46,brown);
      label('measurement Aᵀy',-4.55,-.62,brown);
      label('measurement y',2.3,-.62,brown);
      return 'A moves data forward. Aᵀ moves the output measurement back to the input so the scalar score stays the same.';
    case 'rotation':
      axes();
      path(ellipse(2,2,0),gray,1.3,[4,4]);
      arrow([0,0],[1.6,1.2],jade);
      arrow([0,0],[-1.2,1.6],brown);
      label('x',1.75,1.24,jade);
      label('Qx',-1.8,1.7,brown);
      return 'A quarter turn changes direction while the original vector and its image stay on the same norm contour.';
    case 'projection':
    case 'pca':
      axes();
      path([[-4,-2],[4,2]],jade,2);
      dot(2,2,brown);
      dot(2.4,1.2,jade);
      path([[2,2],[2.4,1.2]],brown,2,[5,4]);
      if(kind==='pca') for(const [a,b] of [[-2,-.45],[-2.8,-1.7],[-1,-1.1],[1,.4],[3,1.15],[.3,-.4]]) dot(a,b);
      label('x',2,2.35,brown);
      label('Px',2.6,1.12,jade);
      return kind==='pca' ? 'The retained line captures as much centered scatter as possible. Each residual points perpendicular to it.' : 'The closest point on the green line is the projection Px. The dashed difference x−Px is perpendicular to that line.';
    case 'iteration':
      axes();
      arrow([0,0],[0,1.65],brown);
      arrow([0,0],[1.65,0],jade);
      label('e₂',.12,1.65,brown);
      label('Ae₂ = e₁',1.8,.25,jade);
      label('A²e₂ = 0',.35,-1.1);
      return 'For A=[0,1;0,0], the vertical unit arrow is transferred to the horizontal axis at full length. The next application sends it to zero.';
    case 'ellipse':
    case 'gaussian':
      axes();
      path(ellipse(2.7,1.0,.65),jade,3);
      path(ellipse(1.75,.65,.65),jade,1,[5,4]);
      path([[-2,-1.52],[2,1.52]],brown,1.5);
      path([[.64,-.84],[-.64,.84]],gray,1.5);
      label('principal directions',2.15,1.65,brown);
      return kind==='ellipse' ? 'Eigenvectors are the natural axes of a positive definite quadratic form. A higher energy coefficient makes the corresponding contour radius smaller.' : 'An ellipse shows the principal directions of a Gaussian cloud. For a fixed probability-density contour, a larger variance gives a longer axis.';
    case 'noise':
      axes();
      arrow([0,0],[3.1,0],jade);
      arrow([0,0],[0,.5],brown);
      path([[-1,-.2],[1,-.2]],brown,1.8,[3,3]);
      path([[-1,.2],[1,.2]],brown,1.8,[3,3]);
      label('strong direction',2.6,.38,jade);
      label('small stretch',.16,.62,brown);
      label('noise band',.3,-.6,brown);
      return 'The observation noise may be comparable to a weak direction even when the direction survives exactly.';
    case 'clusters':
      axes();
      for (const [a,b] of [[-3,1],[-2,-.4],[-1.6,.6],[-2.6,-.2]]) dot(a,b,jade);
      for (const [a,b] of [[1.5,.3],[2.3,.9],[3,-.2],[2.2,-.5]]) dot(a,b,brown);
      for (const [a,b,color] of [[-2.3,.25,jade],[2.25,.125,brown]]) {
        path([[a-.23,b],[a+.23,b]],color,4);
        path([[a,b-.27],[a,b+.27]],color,4);
      }
      label('each cluster keeps its own mean',-2.15,-1.6);
      return 'The best constant fitted point inside each cluster is its centroid. The normalized indicator projection repeats that centroid for the cluster members.';
    case 'regression':
      axes();
      path([[-4,-2],[4,2]],jade,2);
      for (const [a,b] of [[-3,-1],[-1.5,-1.4],[.15,.7],[1.7,.5],[3.2,2]]) {
        dot(a,b,brown);
        path([[a,a/2],[a,b]],brown,1.4,[3,4]);
      }
      label('fitted values',2,-.7,jade);
      return 'The fit minimizes squared response residuals in data coordinates. The corresponding residual vector is perpendicular to the design’s column space in observation space.';
    default:
      throw new Error('Missing course diagram: ' + kind);
  }
}
