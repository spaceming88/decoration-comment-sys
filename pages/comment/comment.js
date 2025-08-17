// comment.js
Page({
  data: {
    activeFilter: 'all',
    comments: [],
    filteredComments: [],
    totalComments: 0,
    averageRating: 0,
    likesReceived: 0,
    showEditModal: false,
    showDeleteModal: false,
    editForm: {
      id: null,
      rating: 5,
      content: '',
      tags: []
    },
    deleteCommentId: null,
    availableTags: ['设计专业', '施工质量好', '服务态度好', '价格合理', '工期准时', '材料环保', '沟通顺畅', '售后保障']
  },

  onLoad() {
    this.loadMyComments();
  },

  onShow() {
    // 页面显示时刷新数据
    this.loadMyComments();
  },

  // 加载我的评论
  loadMyComments() {
    // 模拟数据，实际项目中应该从API获取
    const mockComments = [
      {
        id: 1,
        companyId: 1,
        companyName: '华美装饰设计有限公司',
        companyLogo: '/images/company1.png',
        rating: 5,
        content: '华美装饰的设计师非常专业，能够很好地理解我们的需求。施工质量也很棒，工人师傅手艺很好，整体效果超出预期。',
        images: ['/images/comment1.jpg', '/images/comment2.jpg'],
        tags: ['设计专业', '施工质量好'],
        likes: 12,
        replies: 2,
        createTime: '2024-01-15'
      },
      {
        id: 2,
        companyId: 2,
        companyName: '雅居装饰工程公司',
        companyLogo: '/images/company2.png',
        rating: 4,
        content: '服务态度很好，沟通顺畅。装修过程中遇到问题都能及时解决，整体比较满意。',
        images: [],
        tags: ['服务态度好', '沟通顺畅'],
        likes: 8,
        replies: 1,
        createTime: '2024-01-10'
      },
      {
        id: 3,
        companyId: 3,
        companyName: '欧派家居装饰',
        companyLogo: '/images/company3.png',
        rating: 5,
        content: '价格合理，材料环保，工期也准时。装修后的效果很满意，推荐给朋友了。',
        images: ['/images/comment3.jpg'],
        tags: ['价格合理', '材料环保', '工期准时'],
        likes: 15,
        replies: 0,
        createTime: '2024-01-05'
      }
    ];

    this.setData({
      comments: mockComments,
      filteredComments: mockComments
    });

    this.calculateStats();
    this.filterComments();
  },

  // 计算统计数据
  calculateStats() {
    const comments = this.data.comments;
    if (comments.length === 0) return;

    const totalRating = comments.reduce((sum, comment) => sum + comment.rating, 0);
    const averageRating = (totalRating / comments.length).toFixed(1);
    const totalLikes = comments.reduce((sum, comment) => sum + comment.likes, 0);

    this.setData({
      totalComments: comments.length,
      averageRating,
      likesReceived: totalLikes
    });
  },

  // 设置筛选条件
  setFilter(e) {
    const filter = e.currentTarget.dataset.filter;
    this.setData({
      activeFilter: filter
    });
    this.filterComments();
  },

  // 筛选评论
  filterComments() {
    let filtered = this.data.comments;

    switch (this.data.activeFilter) {
      case 'recent':
        // 按时间排序，最近的在前
        filtered = [...filtered].sort((a, b) => new Date(b.createTime) - new Date(a.createTime));
        break;
      case 'liked':
        // 按点赞数排序，点赞多的在前
        filtered = [...filtered].sort((a, b) => b.likes - a.likes);
        break;
      default:
        // 全部，按时间倒序
        filtered = [...filtered].sort((a, b) => new Date(b.createTime) - new Date(a.createTime));
    }

    this.setData({
      filteredComments: filtered
    });
  },

  // 跳转到公司详情
  goToCompany(e) {
    const companyId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/company/company?id=${companyId}`
    });
  },

  // 跳转到公司列表
  goToCompanyList() {
    wx.switchTab({
      url: '/pages/index/index'
    });
  },

  // 编辑评论
  editComment(e) {
    const commentId = e.currentTarget.dataset.id;
    const comment = this.data.comments.find(c => c.id === commentId);
    
    if (comment) {
      this.setData({
        showEditModal: true,
        editForm: {
          id: comment.id,
          rating: comment.rating,
          content: comment.content,
          tags: [...comment.tags]
        }
      });
    }
  },

  // 隐藏编辑弹窗
  hideEditModal() {
    this.setData({
      showEditModal: false,
      editForm: {
        id: null,
        rating: 5,
        content: '',
        tags: []
      }
    });
  },

  // 设置编辑评分
  setEditRating(e) {
    const rating = e.currentTarget.dataset.rating;
    this.setData({
      'editForm.rating': rating
    });
  },

  // 编辑评论内容输入
  onEditInput(e) {
    this.setData({
      'editForm.content': e.detail.value
    });
  },

  // 切换编辑标签选择
  toggleEditTag(e) {
    const tag = e.currentTarget.dataset.tag;
    const tags = this.data.editForm.tags;
    const index = tags.indexOf(tag);
    
    if (index > -1) {
      tags.splice(index, 1);
    } else {
      tags.push(tag);
    }
    
    this.setData({
      'editForm.tags': tags
    });
  },

  // 更新评论
  updateComment() {
    const { id, rating, content, tags } = this.data.editForm;
    
    if (!content.trim()) {
      wx.showToast({
        title: '请输入评价内容',
        icon: 'none'
      });
      return;
    }

    // 更新评论数据
    const comments = this.data.comments.map(comment => {
      if (comment.id === id) {
        return {
          ...comment,
          rating,
          content: content.trim(),
          tags
        };
      }
      return comment;
    });

    this.setData({
      comments,
      filteredComments: comments,
      showEditModal: false
    });

    // 重新计算统计
    this.calculateStats();
    this.filterComments();

    wx.showToast({
      title: '评价更新成功',
      icon: 'success'
    });
  },

  // 删除评论
  deleteComment(e) {
    const commentId = e.currentTarget.dataset.id;
    this.setData({
      showDeleteModal: true,
      deleteCommentId: commentId
    });
  },

  // 隐藏删除弹窗
  hideDeleteModal() {
    this.setData({
      showDeleteModal: false,
      deleteCommentId: null
    });
  },

  // 确认删除
  confirmDelete() {
    const commentId = this.data.deleteCommentId;
    
    // 删除评论
    const comments = this.data.comments.filter(comment => comment.id !== commentId);
    
    this.setData({
      comments,
      filteredComments: comments,
      showDeleteModal: false,
      deleteCommentId: null
    });

    // 重新计算统计
    this.calculateStats();
    this.filterComments();

    wx.showToast({
      title: '评价删除成功',
      icon: 'success'
    });
  },

  // 预览图片
  previewImage(e) {
    const urls = e.currentTarget.dataset.urls;
    const current = e.currentTarget.dataset.current;
    
    wx.previewImage({
      urls,
      current
    });
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadMyComments();
    wx.stopPullDownRefresh();
  },

  // 上拉加载更多
  onReachBottom() {
    // 实际项目中这里应该调用API加载更多评论
    wx.showToast({
      title: '暂无更多评论',
      icon: 'none'
    });
  },

  // 页面分享功能
  onShareAppMessage() {
    return {
      title: '我的装修评论 - 分享装修经验',
      path: '/pages/comment/comment',
      imageUrl: '/images/share-cover.png'
    };
  },

  // 分享到朋友圈
  onShareTimeline() {
    return {
      title: '我的装修评论 - 分享装修经验',
      imageUrl: '/images/share-cover.png'
    };
  }
});
