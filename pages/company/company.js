// company.js
Page({
  data: {
    companyId: null,
    company: {},
    comments: [],
    showCommentModal: false,
    showReplyModal: false,
    commentForm: {
      rating: 5,
      content: '',
      tags: [],
      images: []
    },
    replyForm: {
      content: ''
    },
    replyTarget: {},
    availableTags: ['设计专业', '施工质量好', '服务态度好', '价格合理', '工期准时', '材料环保', '沟通顺畅', '售后保障'],
    hasMoreComments: false,
    page: 1,
    pageSize: 10
  },

  onLoad(options) {
    if (options.id) {
      this.setData({
        companyId: options.id
      });
      this.loadCompanyDetail();
      this.loadComments();
    }
  },

  // 加载公司详情
  loadCompanyDetail() {
    const mockCompany = {
      id: this.data.companyId,
      name: '华美装饰设计有限公司',
      logo: '/images/company1.png',
      rating: 4.8,
      reviewCount: 156,
      status: 'active',
      address: '北京市朝阳区建国路88号',
      phone: '010-88888888',
      styles: ['现代简约', '欧式豪华'],
      minPrice: 15,
      maxPrice: 80,
      establishYear: 2010,
      teamSize: 45,
      description: '华美装饰设计有限公司成立于2010年，是一家专业从事室内外装饰设计、施工、监理为一体的综合性装饰企业。'
    };

    this.setData({
      company: mockCompany
    });
  },

  // 加载评论列表
  loadComments() {
    const mockComments = [
      {
        id: 1,
        userName: '张先生',
        userAvatar: '/images/avatar1.png',
        rating: 5,
        content: '华美装饰的设计师非常专业，能够很好地理解我们的需求。',
        images: ['/images/comment1.jpg'],
        tags: ['设计专业', '施工质量好'],
        likes: 12,
        createTime: '2024-01-15',
        replies: [
          {
            id: 101,
            userName: '华美装饰客服',
            userAvatar: '/images/company1.png',
            content: '感谢您的认可，我们会继续努力提供更好的服务！',
            createTime: '2024-01-16'
          }
        ]
      }
    ];

    this.setData({
      comments: mockComments
    });
    this.calculateStats();
  },

  // 计算评论统计
  calculateStats() {
    const comments = this.data.comments;
    if (comments.length === 0) return;

    const totalRating = comments.reduce((sum, comment) => sum + comment.rating, 0);
    const averageRating = (totalRating / comments.length).toFixed(1);
    const positiveCount = comments.filter(comment => comment.rating >= 4).length;
    const positiveRate = Math.round((positiveCount / comments.length) * 100);

    this.setData({
      averageRating,
      positiveRate
    });
  },

  // 显示评论弹窗
  showCommentModal() {
    this.setData({
      showCommentModal: true
    });
  },

  // 隐藏评论弹窗
  hideCommentModal() {
    this.setData({
      showCommentModal: false,
      commentForm: {
        rating: 5,
        content: '',
        tags: [],
        images: []
      }
    });
  },

  // 设置评分
  setRating(e) {
    const rating = e.currentTarget.dataset.rating;
    this.setData({
      'commentForm.rating': rating
    });
  },

  // 评论内容输入
  onCommentInput(e) {
    this.setData({
      'commentForm.content': e.detail.value
    });
  },

  // 切换标签选择
  toggleTag(e) {
    const tag = e.currentTarget.dataset.tag;
    const tags = this.data.commentForm.tags;
    const index = tags.indexOf(tag);
    
    if (index > -1) {
      tags.splice(index, 1);
    } else {
      tags.push(tag);
    }
    
    this.setData({
      'commentForm.tags': tags
    });
  },

  // 选择图片
  chooseImage() {
    wx.chooseImage({
      count: 6 - this.data.commentForm.images.length,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const newImages = [...this.data.commentForm.images, ...res.tempFilePaths];
        this.setData({
          'commentForm.images': newImages
        });
      }
    });
  },

  // 移除图片
  removeImage(e) {
    const index = e.currentTarget.dataset.index;
    const images = this.data.commentForm.images;
    images.splice(index, 1);
    this.setData({
      'commentForm.images': images
    });
  },

  // 提交评论
  submitComment() {
    const { rating, content, tags, images } = this.data.commentForm;
    
    if (!content.trim()) {
      wx.showToast({
        title: '请输入评价内容',
        icon: 'none'
      });
      return;
    }

    const newComment = {
      id: Date.now(),
      userName: '我',
      userAvatar: '/images/my-avatar.png',
      rating,
      content: content.trim(),
      images,
      tags,
      likes: 0,
      createTime: new Date().toISOString().split('T')[0]
    };

    const comments = [newComment, ...this.data.comments];
    this.setData({
      comments,
      showCommentModal: false,
      commentForm: {
        rating: 5,
        content: '',
        tags: [],
        images: []
      }
    });

    this.calculateStats();

    wx.showToast({
      title: '评价提交成功',
      icon: 'success'
    });
  },

  // 点赞评论
  likeComment(e) {
    const commentId = e.currentTarget.dataset.id;
    const comments = this.data.comments.map(comment => {
      if (comment.id === commentId) {
        return { ...comment, likes: comment.likes + 1 };
      }
      return comment;
    });
    
    this.setData({ comments });
  },

  // 显示回复弹窗
  replyComment(e) {
    const commentId = e.currentTarget.dataset.id;
    const comment = this.data.comments.find(c => c.id === commentId);
    
    this.setData({
      showReplyModal: true,
      replyTarget: comment,
      replyForm: { content: '' }
    });
  },

  // 隐藏回复弹窗
  hideReplyModal() {
    this.setData({
      showReplyModal: false,
      replyForm: { content: '' }
    });
  },

  // 回复内容输入
  onReplyInput(e) {
    this.setData({
      'replyForm.content': e.detail.value
    });
  },

  // 提交回复
  submitReply() {
    const { content } = this.data.replyForm;
    const { replyTarget } = this.data;
    
    if (!content.trim()) {
      wx.showToast({
        title: '请输入回复内容',
        icon: 'none'
      });
      return;
    }

    const newReply = {
      id: Date.now(),
      userName: '我', // 模拟当前用户
      userAvatar: '/images/my-avatar.png',
      content: content.trim(),
      createTime: new Date().toLocaleDateString()
    };

    // 更新评论的回复列表
    const comments = this.data.comments.map(comment => {
      if (comment.id === replyTarget.id) {
        const replies = comment.replies || [];
        return {
          ...comment,
          replies: [...replies, newReply]
        };
      }
      return comment;
    });

    this.setData({
      comments,
      showReplyModal: false,
      replyForm: { content: '' }
    });

    wx.showToast({
      title: '回复提交成功',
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

  // 拨打电话
  callCompany() {
    wx.makePhoneCall({
      phoneNumber: this.data.company.phone,
      success: () => {
        console.log('拨打电话成功');
      },
      fail: () => {
        console.log('拨打电话失败');
      }
    });
  },

  // 分享公司
  shareCompany() {
    console.log('分享公司按钮被点击');
    
    // 直接显示分享选项
    this.showShareOptions();
  },

  // 显示分享选项
  showShareOptions() {
    wx.showActionSheet({
      itemList: ['分享给朋友', '分享到朋友圈'],
      success: (res) => {
        if (res.tapIndex === 0) {
          // 分享给朋友
          this.triggerShare('friend');
        } else if (res.tapIndex === 1) {
          // 分享到朋友圈
          this.triggerShare('timeline');
        }
      }
    });
  },

  // 触发分享
  triggerShare(type) {
    const company = this.data.company;
    const shareData = {
      title: `${company.name} - 专业装修服务，评分${company.rating}分`,
      path: `/pages/company/company?id=${company.id}`,
      imageUrl: company.logo || '/images/share-cover.png'
    };

    if (type === 'friend') {
      // 分享给朋友 - 直接显示分享菜单
      this.manualShareToFriend(shareData);
    } else if (type === 'timeline') {
      // 分享到朋友圈 - 直接显示分享菜单
      this.manualShareToTimeline(shareData);
    }
  },

  // 手动触发分享给朋友
  manualShareToFriend(shareData) {
    // 直接显示分享给朋友的菜单
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage'],
      success: () => {
        console.log('分享给朋友菜单显示成功');
        // 显示成功提示
        wx.showToast({
          title: '分享菜单已显示',
          icon: 'success',
          duration: 1500
        });
      },
      fail: (err) => {
        console.log('分享给朋友菜单显示失败:', err);
        // 如果显示分享菜单失败，显示确认对话框
        wx.showModal({
          title: '分享给朋友',
          content: `确定要分享"${shareData.title}"给朋友吗？\n请点击右上角菜单选择分享给朋友`,
          confirmText: '知道了',
          showCancel: false
        });
      }
    });
  },

  // 手动触发分享到朋友圈
  manualShareToTimeline(shareData) {
    // 直接显示分享到朋友圈的菜单
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareTimeline'],
      success: () => {
        console.log('分享到朋友圈菜单显示成功');
        // 显示成功提示
        wx.showToast({
          title: '分享菜单已显示',
          icon: 'success',
          duration: 1500
        });
      },
      fail: (err) => {
        console.log('分享到朋友圈菜单显示失败:', err);
        // 如果显示分享菜单失败，显示确认对话框
        wx.showModal({
          title: '分享到朋友圈',
          content: `确定要分享"${shareData.title}"到朋友圈吗？\n请点击右上角菜单选择分享到朋友圈`,
          confirmText: '知道了',
          showCancel: false
        });
      }
    });
  },

  // 加载更多评论
  loadMoreComments() {
    wx.showToast({
      title: '暂无更多评论',
      icon: 'none'
    });
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadCompanyDetail();
    this.loadComments();
    wx.stopPullDownRefresh();
  },

  // 上拉加载更多
  onReachBottom() {
    if (this.data.hasMoreComments) {
      this.loadMoreComments();
    }
  },

  // 分享给朋友
  onShareAppMessage() {
    const company = this.data.company;
    return {
      title: `${company.name} - 专业装修服务，评分${company.rating}分`,
      path: `/pages/company/company?id=${company.id}`,
      imageUrl: company.logo || '/images/share-cover.png'
    };
  },

  // 分享到朋友圈
  onShareTimeline() {
    const company = this.data.company;
    return {
      title: `${company.name} - 专业装修服务，评分${company.rating}分`,
      imageUrl: company.logo || '/images/share-cover.png'
    };
  }
});
