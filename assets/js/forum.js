/* ============================================
   NutriVerse — Forum Page Logic
   ============================================ */

const Forum = {
  activeCategory: 'All',
  activeSort: 'newest',
  selectedPostId: null,

  /**
   * Initialize Forum Module
   */
  init() {
    this.loadPosts();
    this.bindFilters();
    this.bindModal();
    this.bindPostForm();
    this.bindExpandedViewControls();
    this.bindCommentForm();
  },

  /**
   * Load and render posts from LocalStorage
   */
  loadPosts() {
    let posts = Storage.get('forumPosts', []);

    // Update global stat counts
    let totalComments = 0;
    posts.forEach(p => {
      totalComments += (p.comments || []).length;
    });

    const totPostsVal = document.getElementById('totalPostsVal');
    const totCommentsVal = document.getElementById('totalCommentsVal');
    if (totPostsVal) totPostsVal.textContent = posts.length;
    if (totCommentsVal) totCommentsVal.textContent = totalComments;

    // Filter by category
    if (this.activeCategory !== 'All') {
      posts = posts.filter(p => p.category === this.activeCategory);
    }

    // Sort
    if (this.activeSort === 'newest') {
      posts.sort((a, b) => new Date(b.date) - new Date(a.date));
    } else if (this.activeSort === 'likes') {
      posts.sort((a, b) => (b.likes || 0) - (a.likes || 0));
    }

    this.renderPosts(posts);
  },

  /**
   * Render posts list in DOM
   */
  renderPosts(posts) {
    const list = document.getElementById('postList');
    if (!list) return;

    list.innerHTML = '';

    if (posts.length === 0) {
      list.innerHTML = `
        <div class="forum-empty">
          <div class="forum-empty-icon">💬</div>
          <div class="forum-empty-title">No discussions found</div>
          <div class="forum-empty-text">Be the first to start a conversation in the "${this.activeCategory}" category!</div>
        </div>
      `;
      return;
    }

    posts.forEach(post => {
      const card = document.createElement('div');
      card.className = 'post-card';
      
      // Determine category badge class
      let catClass = 'cat-general';
      if (post.category === 'Nutrition Science') catClass = 'cat-nutrition-science';
      else if (post.category === 'Clinical Cases') catClass = 'cat-clinical-cases';
      else if (post.category === 'Education') catClass = 'cat-education';

      // Safe comments count
      const commCount = post.comments ? post.comments.length : 0;
      const likeCount = post.likes || 0;

      // Check if current user liked it
      const currentUser = Storage.get('currentUser', null);
      const isLiked = post.likedBy && currentUser && post.likedBy.includes(currentUser.id);

      card.innerHTML = `
        <div class="post-card-header">
          <div class="avatar sm">${post.avatar || 'U'}</div>
          <div class="post-author-info">
            <div class="post-author-name">${post.author}</div>
            <div class="post-date">${Utils.timeAgo ? Utils.timeAgo(post.date) : post.date}</div>
          </div>
          <span class="post-category-badge ${catClass}">${post.category}</span>
        </div>
        <h3 class="post-title">${post.title}</h3>
        <p class="post-preview">${post.content}</p>
        <div class="post-footer">
          <button class="post-action like-action-btn ${isLiked ? 'liked' : ''}" data-id="${post.id}">
            <span class="action-icon">❤️</span>
            <span>Like (${likeCount})</span>
          </button>
          <div class="post-action">
            <span class="action-icon">💬</span>
            <span>Comments (${commCount})</span>
          </div>
        </div>
      `;

      // Entire card click opens the details (except clicking the like button)
      card.onclick = (e) => {
        if (e.target.closest('.like-action-btn')) {
          e.stopPropagation();
          this.toggleLike(post.id);
        } else {
          this.openPostDetails(post.id);
        }
      };

      list.appendChild(card);
    });
  },

  /**
   * Bind category filter tabs and sorting dropdown
   */
  bindFilters() {
    const tabs = document.querySelectorAll('.category-tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        this.activeCategory = tab.dataset.category;
        this.loadPosts();
      });
    });

    const sortSelect = document.getElementById('sortSelect');
    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        this.activeSort = e.target.value;
        this.loadPosts();
      });
    }
  },

  /**
   * Modal show/hide handlers
   */
  bindModal() {
    const modal = document.getElementById('newPostModal');
    const openBtn = document.getElementById('createPostBtn');
    const closeBtn = document.getElementById('closeModalBtn');
    const cancelBtn = document.getElementById('cancelPostBtn');

    if (!modal) return;

    const openModal = () => modal.classList.add('active');
    const closeModal = () => {
      modal.classList.remove('active');
      document.getElementById('newPostForm').reset();
    };

    if (openBtn) openBtn.addEventListener('click', openModal);
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeModal);

    // Close on overlay click
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  },

  /**
   * Handle writing a new post
   */
  bindPostForm() {
    const form = document.getElementById('newPostForm');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const user = Storage.get('currentUser', null);
      if (!user) return Toast.error('Please login to write a post');

      const title = document.getElementById('newPostTitle').value.trim();
      const category = document.getElementById('newPostCategory').value;
      const content = document.getElementById('newPostContent').value.trim();

      if (!title || !content) return Toast.error('Please enter all required fields');

      const initials = user.name ? user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'U';

      const newPost = {
        id: 'post_' + Utils.generateId(),
        author: user.name || user.email,
        avatar: initials,
        title: title,
        content: content,
        category: category,
        likes: 0,
        likedBy: [],
        comments: [],
        date: new Date().toISOString()
      };

      // Save post
      Storage.push('forumPosts', newPost);

      // Award XP (+50 XP for posting)
      this.awardXP(50);

      // Check forum contributor achievement
      this.unlockContributorAchievement();

      Toast.success('Discussion topic published! (+50 XP)');
      
      // Close modal
      document.getElementById('newPostModal').classList.remove('active');
      form.reset();

      this.loadPosts();
    });
  },

  /**
   * Toggle liking a post from main feed
   */
  toggleLike(postId) {
    const posts = Storage.get('forumPosts', []);
    const post = posts.find(p => p.id === postId);
    const user = Storage.get('currentUser', null);

    if (!post || !user) return;

    if (!post.likedBy) post.likedBy = [];

    const index = post.likedBy.indexOf(user.id);
    if (index === -1) {
      // Like
      post.likedBy.push(user.id);
      post.likes = (post.likes || 0) + 1;
    } else {
      // Unlike
      post.likedBy.splice(index, 1);
      post.likes = Math.max(0, (post.likes || 0) - 1);
    }

    Storage.set('forumPosts', posts);
    this.loadPosts();

    // If active in expanded view, sync details
    if (this.selectedPostId === postId) {
      this.renderExpandedPost(post);
    }
  },

  /**
   * Open the detailed single post view
   */
  openPostDetails(postId) {
    const posts = Storage.get('forumPosts', []);
    const post = posts.find(p => p.id === postId);

    if (!post) return;

    this.selectedPostId = postId;
    
    // Render Expanded Card Details
    this.renderExpandedPost(post);

    // Toggle Views
    document.getElementById('forumMainView').style.display = 'none';
    
    const expView = document.getElementById('postExpandedView');
    expView.className = 'post-expanded active';
  },

  /**
   * Render single post expanded details
   */
  renderExpandedPost(post) {
    document.getElementById('expandedPostTitle').textContent = post.title;
    document.getElementById('expandedPostContent').textContent = post.content;
    document.getElementById('expandedPostDate').textContent = Utils.timeAgo ? Utils.timeAgo(post.date) : post.date;
    document.getElementById('expandedPostAuthorName').textContent = post.author;
    document.getElementById('expandedPostAuthorAvatar').textContent = post.avatar || 'U';
    
    const catBadge = document.getElementById('expandedPostCategory');
    catBadge.textContent = post.category;
    
    // Determine category badge class
    let catClass = 'cat-general';
    if (post.category === 'Nutrition Science') catClass = 'cat-nutrition-science';
    else if (post.category === 'Clinical Cases') catClass = 'cat-clinical-cases';
    else if (post.category === 'Education') catClass = 'cat-education';
    catBadge.className = `post-category-badge ${catClass}`;

    // Likes count sync
    const user = Storage.get('currentUser', null);
    const isLiked = post.likedBy && user && post.likedBy.includes(user.id);
    const likeBtn = document.getElementById('expandedLikeBtn');
    
    if (likeBtn) {
      likeBtn.className = `like-btn ${isLiked ? 'liked' : ''}`;
      document.getElementById('expandedLikeCount').textContent = `(${post.likes || 0})`;
      document.getElementById('expandedLikeText').textContent = isLiked ? 'Liked' : 'Like';
    }

    // Render comments list
    this.renderComments(post.comments || []);
  },

  /**
   * Render comments list
   */
  renderComments(comments) {
    const list = document.getElementById('commentsList');
    document.getElementById('commentsCountText').textContent = comments.length;

    if (!list) return;
    list.innerHTML = '';

    if (comments.length === 0) {
      list.innerHTML = `<div style="font-size:12px; color:var(--text-muted); font-style:italic; padding: var(--space-md) 0;">No comments yet. Start the clinical debate!</div>`;
      return;
    }

    comments.forEach(c => {
      const item = document.createElement('div');
      item.className = 'comment-item';
      
      const likesCount = c.likes || 0;

      item.innerHTML = `
        <div class="avatar sm comment-avatar">${c.avatar || 'U'}</div>
        <div class="comment-body">
          <div class="comment-header">
            <span class="comment-author">${c.author}</span>
            <span class="comment-date">${Utils.timeAgo ? Utils.timeAgo(c.date) : c.date}</span>
          </div>
          <p class="comment-text">${c.text}</p>
          <div class="comment-actions">
            <button class="comment-like-btn" data-id="${c.id}">
              <span>❤️</span> <span>Like (${likesCount})</span>
            </button>
          </div>
        </div>
      `;

      // Comment Like Handler
      item.querySelector('.comment-like-btn').onclick = () => {
        this.likeComment(c.id);
      };

      list.appendChild(item);
    });
  },

  /**
   * Bind Back buttons and Likes
   */
  bindExpandedViewControls() {
    const backBtn = document.getElementById('backToForumBtn');
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        this.selectedPostId = null;
        document.getElementById('postExpandedView').className = 'post-expanded';
        document.getElementById('forumMainView').style.display = 'block';
        this.loadPosts();
      });
    }

    const likeBtn = document.getElementById('expandedLikeBtn');
    if (likeBtn) {
      likeBtn.addEventListener('click', () => {
        if (this.selectedPostId) {
          this.toggleLike(this.selectedPostId);
        }
      });
    }
  },

  /**
   * Add a Comment Reply
   */
  bindCommentForm() {
    const form = document.getElementById('addCommentForm');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      if (!this.selectedPostId) return;

      const user = Storage.get('currentUser', null);
      if (!user) return Toast.error('Please login to reply');

      const text = document.getElementById('commentTextInput').value.trim();
      if (!text) return;

      const posts = Storage.get('forumPosts', []);
      const post = posts.find(p => p.id === this.selectedPostId);

      if (!post) return;

      const initials = user.name ? user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'U';

      const comment = {
        id: 'c_' + Utils.generateId(),
        author: user.name || user.email,
        avatar: initials,
        text: text,
        date: new Date().toISOString(),
        likes: 0
      };

      if (!post.comments) post.comments = [];
      post.comments.push(comment);

      Storage.set('forumPosts', posts);

      // Award XP (+15 XP for comment reply)
      this.awardXP(15);

      // Check forum contributor achievement
      this.unlockContributorAchievement();

      Toast.success('Reply submitted successfully! (+15 XP)');
      document.getElementById('commentTextInput').value = '';

      // Rerender expanded card
      this.renderExpandedPost(post);
    });
  },

  /**
   * Like a Comment Reply
   */
  likeComment(commentId) {
    const posts = Storage.get('forumPosts', []);
    const post = posts.find(p => p.id === this.selectedPostId);

    if (!post) return;

    const comment = post.comments.find(c => c.id === commentId);
    if (!comment) return;

    comment.likes = (comment.likes || 0) + 1;

    Storage.set('forumPosts', posts);
    this.renderExpandedPost(post);
    Toast.success('Comment liked');
  },

  /**
   * Helper to award XP and check for level-ups
   */
  awardXP(xpVal) {
    const userXP = Storage.get('userXP', { totalXP: 0, level: 1, streak: 0, achievements: [] });
    userXP.totalXP = (userXP.totalXP || 0) + xpVal;

    // Check level up
    let newLvl = 1;
    for (let i = 0; i < this.LEVEL_THRESHOLDS.length; i++) {
      if (userXP.totalXP >= this.LEVEL_THRESHOLDS[i]) {
        newLvl = i + 1;
      }
    }
    const levelledUp = newLvl > userXP.level;
    userXP.level = newLvl;
    
    Storage.set('userXP', userXP);

    if (levelledUp) {
      setTimeout(() => {
        Toast.success(`🎉 Level Up! You are now Level ${newLvl}!`);
      }, 1000);
    }
  },

  /**
   * Helper to unlock "Community Voice" (forum_contributor) achievement
   */
  unlockContributorAchievement() {
    const userXP = Storage.get('userXP', { totalXP: 0, level: 1, streak: 0, achievements: [] });
    const hasContributor = userXP.achievements.some(a => a.id === 'forum_contributor');
    
    if (!hasContributor) {
      userXP.achievements.push({
        id: 'forum_contributor',
        name: 'Community Voice',
        icon: '💬',
        date: Utils.today(),
        xp: 100
      });
      userXP.totalXP += 100;
      Storage.set('userXP', userXP);
      
      setTimeout(() => {
        Toast.success('🏆 Badge Unlocked: Community Voice! (+100 XP)');
      }, 1500);
    }
  }
};

// Bind DOM loaded
document.addEventListener('DOMContentLoaded', () => {
  Forum.init();
});
