// Mini Social — client-only demo using localStorage
(function(){
  // Helpers
  const $ = id => document.getElementById(id);
  const now = () => new Date().toISOString();

  // Storage keys
  const K_USERS = 'ms_users_v1';
  const K_AUTH = 'ms_auth_v1';
  const K_POSTS = 'ms_posts_v1';

  // DOM
  const authSection = $('authSection');
  const feedSection = $('feedSection');
  const authMsg = $('authMsg');
  const userArea = $('userArea');
  const postsEl = $('posts');

  // Buttons
  $('btnRegister').addEventListener('click', register);
  $('btnLogin').addEventListener('click', login);
  $('btnGuest').addEventListener('click', guest);
  $('btnPost').addEventListener('click', createPost);
  $('btnRefresh').addEventListener('click', renderPosts);
  $('btnLogout').addEventListener('click', logout);

  // Init
  renderUI();
  renderPosts();

  // Functions
  function load(key, def=[]){
    try { return JSON.parse(localStorage.getItem(key) || 'null') || def; } catch(e){ return def; }
  }
  function save(key, v){ localStorage.setItem(key, JSON.stringify(v)); }

  function getUsers(){ return load(K_USERS, []); }
  function getPosts(){ return load(K_POSTS, []); }
  function setPosts(p){ save(K_POSTS, p); }

  function getAuth(){ return load(K_AUTH, null); }
  function setAuth(a){ save(K_AUTH, a); }

  function renderUI(){
    const auth = getAuth();
    if(auth && auth.user){
      authSection.classList.add('hidden');
      feedSection.classList.remove('hidden');
      userArea.innerHTML = '<strong>Xin chào, ' + escapeHtml(auth.user.name || auth.user.email) + '</strong>';
    } else {
      authSection.classList.remove('hidden');
      feedSection.classList.add('hidden');
      userArea.innerHTML = '<span class="muted">Bạn chưa đăng nhập</span>';
    }
  }

  function register(){
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const name = document.getElementById('name').value.trim();
    if(!email || !password){ showAuth('Nhập email và mật khẩu', false); return; }
    const users = getUsers();
    if(users.find(u => u.email === email)){ showAuth('Email đã tồn tại', false); return; }
    const user = { id: 'u_' + Math.random().toString(36).slice(2,9), email, password, name: name || email.split('@')[0], createdAt: now() };
    users.push(user); localStorage.setItem(K_USERS, JSON.stringify(users));
    setAuth({ token: 't_' + Math.random().toString(36).slice(2,9), user: { id: user.id, email: user.email, name: user.name } });
    showAuth('Đăng ký thành công', true);
    renderUI();
  }

  function login(){
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    if(!email || !password){ showAuth('Nhập email và mật khẩu', false); return; }
    const users = getUsers();
    const user = users.find(u => u.email === email && u.password === password);
    if(!user){ showAuth('Thông tin đăng nhập sai', false); return; }
    setAuth({ token: 't_' + Math.random().toString(36).slice(2,9), user: { id: user.id, email: user.email, name: user.name } });
    showAuth('Đăng nhập thành công', true);
    renderUI();
  }

  function guest(){
    const guest = { id: 'guest_' + Math.random().toString(36).slice(2,9), email: 'guest@local', name: 'Khách' };
    setAuth({ token: null, user: guest });
    showAuth('Vào như khách', true);
    renderUI();
  }

  function logout(){
    localStorage.removeItem(K_AUTH);
    showAuth('Đã đăng xuất', true);
    renderUI();
  }

  function showAuth(msg, ok){
    authMsg.textContent = msg;
    authMsg.style.color = ok ? '#16a34a' : '#dc2626';
    setTimeout(()=>{ authMsg.textContent = ''; }, 3000);
  }

  function createPost(){
    const auth = getAuth();
    if(!auth || !auth.user){ alert('Bạn cần đăng nhập để đăng bài'); return; }
    const title = document.getElementById('postTitle').value.trim();
    const body = document.getElementById('postBody').value.trim();
    if(!title && !body){ alert('Nhập tiêu đề hoặc nội dung'); return; }
    const posts = getPosts();
    posts.unshift({ id: 'p_' + Math.random().toString(36).slice(2,9), title, body, author: { id: auth.user.id, name: auth.user.name || auth.user.email }, at: now() });
    setPosts(posts);
    document.getElementById('postTitle').value = '';
    document.getElementById('postBody').value = '';
    renderPosts();
  }

  function renderPosts(){
    const posts = getPosts();
    postsEl.innerHTML = '';
    if(posts.length === 0){
      postsEl.innerHTML = '<div class="muted">Chưa có bài viết nào — bạn là người đầu tiên!</div>';
      return;
    }
    posts.forEach(p => {
      const div = document.createElement('div'); div.className = 'post';
      const meta = document.createElement('div'); meta.className = 'meta';
      meta.innerHTML = escapeHtml(p.author.name) + ' • ' + new Date(p.at).toLocaleString();
      const h = document.createElement('div'); h.style.fontWeight='600'; h.textContent = p.title || '(Không tiêu đề)';
      const b = document.createElement('div'); b.style.marginTop='6px'; b.textContent = p.body;
      div.appendChild(meta); div.appendChild(h); div.appendChild(b);
      postsEl.appendChild(div);
    });
  }

  function escapeHtml(s){ return String(s||'').replace(/[&<>"']/g, function(m){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]) }); }

})();