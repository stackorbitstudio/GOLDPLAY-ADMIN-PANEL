if(!localStorage.getItem('adminPass')) localStorage.setItem('adminPass','GoldPlay@786Admin');
function login(){var e=document.getElementById('em').value;var p=document.getElementById('ps').value;
if(e=='zaheerbinzia@gmail.com'&&p==localStorage.getItem('adminPass')){localStorage.setItem('adminLogin','1');location.href='dashboard.html'}
else{document.getElementById('err').style.display='block'}}
function checkLogin(){if(localStorage.getItem('adminLogin')!='1') location.href='index.html'}
function logout(){localStorage.removeItem('adminLogin');location.href='index.html'}
function changePass(){var n=document.getElementById('newPass').value;if(n.length<6){alert('Password must be at least 6 characters');return}localStorage.setItem('adminPass',n);alert('Password Updated')}
