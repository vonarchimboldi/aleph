const q = (skill, prompt, choices, answer, explanation) => ({skill,prompt,choices,answer,explanation});
const step = (id, result, button, item, followUp) => ({id,result,button,item,followUp});

export const sessions = {
  1: {
    diagnostic:[
      q('Transpose', 'In A=[1,2;0,1], what is the top-right entry of Aᵀ?', ['0','1','2'], 0,
        'Transposing moves the bottom-left entry to the top right.'),
      q('Dot product', 'If x=(2,0) and y=(0,3), what is xᵀy?', ['5','0','6'], 1,
        'Multiply matching coordinates and add: 2·0+0·3=0.'),
      q('Quadratic form', 'Let D=diag(2,−1). What is e₂ᵀDe₂?', ['0','2','−1'], 2,
        'De₂=(0,−1). Dotting with e₂ reads −1.')
    ],
    guided: [
      step('split-prompt','split-result','Split the matrix',
        q('Transpose and split','Which matrix is (A+Aᵀ)/2 for the shear?', ['[1,2;0,1]','[1,1;1,1]','[0,1;−1,0]'],1,
          'The two off-diagonal entries become their average, 1. The two diagonal ones stay.'),
        q('Off-diagonal entry','What is the average of the two off-diagonal entries 2 and 0?', ['0','1','2'],1,
          'Both mirrored positions receive the same average.')),
      step('turn-prompt','turn-result','Compare step and turn',
        q('Skew and rotation','What is the length of e₁+tJe₁ for t≠0?', ['Greater than one','Exactly one','Less than one'],0,
          'The new coordinates are (1,t). A nonzero vertical component increases its length.'),
        q('Pythagoras','What is the squared length of (1,t)?', ['1','1+t²','(1+t)²'],1,
          'Square each coordinate and add. The cross term is zero.')),
      step('quad-prompt','quad-result','Read the along-arrow component',
        q('Along-arrow measurement','The shear sends e₂ to (2,1). What is e₂ᵀAe₂?', ['0','1','√5'],1,
          'The dot product with e₂ reads the vertical coordinate, which is 1.'),
        q('Read one coordinate','Which coordinate does the vector e₂=(0,1) select in a dot product?', ['The first','The second'],1,
          'The coefficient of the second coordinate is one.')),
      step('spectral-prompt','spectral-result','Rotate the input arrow',
        q('Rayleigh quotient','Which numbers are the minimum and maximum of xᵀAx on unit x for this shear?', ['1 and 1','0 and 2','−2 and 2'],1,
          'The symmetric part gives 2 times the squared coordinate along q₊. That coordinate squared ranges from zero to one.'),
        q('Orthogonal projection','For a unit vector perpendicular to q₊, what is its q₊ coordinate?', ['0','1','√2'],0,
          'Dotting with a perpendicular unit direction gives zero.')),
      step('spectrum-prompt','spectrum-result','Compare the spectra',
        q('Operator and form','For x=(1,−1)/√2, the shear gives xᵀAx=0. Must Ax=0?', ['Yes','No'],1,
          'Multiplication gives (−1,−1)/√2. It is perpendicular to x and has length one.'),
        q('Check the output','What is the second coordinate of A(1,−1) when A=[1,2;0,1]?', ['−1','0','1'],0,
          'The second row simply copies the second input.'))
    ],
    assessment: [
      q('Transpose and split','For B=[2,5;−1,0], what is the entry in row 1, column 2 of its skew part?', ['2','3','5'],1,
        'Look at the difference rather than the sum: (5−(−1))/2 = 3.'),
      q('Skew and rotation','At x=(0,1), the velocity is ẋ=2Jx. What is d‖x‖²/dt right now?', ['−4','0','4'],1,
        'The velocity is (−2,0), so the derivative 2xᵀẋ is zero.'),
      q('Rayleigh quotient','For B=[1,3;−1,1], what are the minimum and maximum of xᵀBx over unit x?', ['1 and 1','0 and 2','−2 and 2'],1,
        'The symmetric part is [1,1;1,1]. Its difference and sum directions give 0 and 2.'),
      q('Operator and form','A nonzero matrix satisfies xᵀBx=0 for all real x. Which statement follows?', ['B has rank 0','B must be skew-symmetric','B preserves every length'],1,
        'Testing e₁, e₂ and e₁+e₂ shows its symmetric part vanishes. For example, 2J satisfies the hypothesis and doubles lengths.')
    ]
  },
  2: {
    diagnostic:[
      q('Form spectrum','For the quarter turn J=[0,−1;1,0], what is xᵀJx for x=e₁?', ['−1','0','1'],1,
        'Je₁=e₂. The dot product of perpendicular unit vectors is zero.'),
      q('Output length','For A=[1,2;0,1], what is ‖Ae₂‖²?', ['1','4','5'],2,
        'The second column is (2,1), so its squared norm is 4+1.'),
      q('Iteration','For A=[1,2;0,1], what is A²e₂?', ['(2,1)','(4,1)','(4,2)'],1,
        'On every application A adds twice the vertical coordinate to the horizontal one.')
    ],
    guided:[
      step('length-prompt','length-result','Build the length matrix',
        q('Output length','Which expression equals ‖Ax‖² for every x?', ['xᵀAx','xᵀ(A+Aᵀ)x/2','xᵀAᵀAx'],2,
          'Start with (Ax)ᵀ(Ax). The first factor becomes xᵀAᵀ.'),
        q('Transpose the image','Which row vector equals (Ax)ᵀ?', ['xᵀA','xᵀAᵀ','Ax'],1,
          'Transpose reverses the factors and transposes each.')),
      step('svd-prompt','svd-result','Draw the two sets of axes',
        q('Singular vectors','If v₊ and v₋ are orthogonal eigenvectors of G, what is (Av₊)ᵀ(Av₋)?', ['0','σ₊σ₋','It depends on the signs of A’s eigenvalues'],0,
          'Move both A factors onto the right to get v₊ᵀGv₋. Applying G to v₋ preserves its direction.'),
        q('Use the eigenvector equation','If Gv₋=σ₋²v₋, which factor remains after taking v₊ᵀGv₋?', ['v₊ᵀv₋','v₊ᵀv₊','det(A)'],0,
          'The dot product of the original input directions is zero.')),
      step('exact-prompt','exact-result','Compute the shear’s full decomposition',
        q('Shear and polar','Which is the characteristic polynomial of G=[1,2;2,5]?', ['λ²−6λ+1','λ²−2λ+1','λ²−6λ+5'],0,
          'Subtract the off-diagonal product from (λ−1)(λ−5).'),
        q('Check the determinant','What is det([1,2;2,5])?', ['0','1','5'],1,
          'Multiply 1·5 and subtract 2·2.')),
      step('invariance-prompt','invariance-result','Compare changes of basis',
        q('Invariance','Which property lets P⁻¹AP and PᵀAP agree for every A?', ['P is invertible','P has determinant one','P has orthonormal columns'],2,
          'Orthonormal columns imply PᵀP=I and P⁻¹=Pᵀ.'),
        q('Test the identity','If A=I, what is PᵀIP?', ['I for every invertible P','PᵀP','P⁻¹P'],1,
          'Agreement with P⁻¹IP then requires PᵀP=I.'))
    ],
    assessment:[
      q('Three spectra','Take B=[0,2;0,0]. Which statement holds?', ['Rank 0 and singular values 0,0','Rank 1 and singular values 2,0','Rank 2 and eigenvalues 2,0'],1,
        'B copies e₂ into 2e₁ and kills e₁. The operator eigenvalues are both zero.'),
      q('Invariance','Take S=I and P=diag(1,3). For PᵀSP, what happens?', ['Eigenvalues change, inertia stays','Inertia changes, eigenvalues stay','Both stay'],0,
        'The new matrix is diag(1,9). Both eigenvalues are still positive.'),
      q('PCA and covariance','Two axes have variances 9 and 1. How much average squared reconstruction error remains after projecting onto the leading PCA axis?', ['0','1','9'],1,
        'Projection keeps the variance 9 direction and leaves all the variance in the other direction.'),
      q('Least squares and adaptation','A weight update is baᵀ for nonzero a and b. Which statement is guaranteed?', ['Exactly one independent direction is written by the update','Its nonzero singular value equals bᵀa','The updated base matrix has rank one'],0,
        'The update always writes a scalar multiple of b. Its singular value is ‖b‖‖a‖. The full updated matrix also includes the base matrix.'),
      q('Integrative check','Two matrices have the same AᵀA. Which property must they share?', ['All eigenvalues','All signed readings xᵀAx','Output lengths for every input'],2,
        'Any orthogonal turn after the map leaves AᵀA and all output lengths fixed, while changing operator eigenvalues or signed readings can be possible.')
    ]
  }
};
