$("loginForm").addEventListener("submit",async e=>{
  e.preventDefault();

  const form=e.currentTarget;
  $("loginMessage").textContent="Signing in…";

  const f=new FormData(form);

  try{
    await api("/admin/login",{
      method:"POST",
      body:JSON.stringify({
        email:f.get("email"),
        password:f.get("password")
      })
    });

    form.reset();
    showDashboard();

  }catch(err){
    $("loginMessage").textContent=err.message;
  }
});
