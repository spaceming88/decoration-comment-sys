// index.js
Page({
  data: {
    searchKeyword: '',
    selectedStyle: 'all',
    companies: [],
    filteredCompanies: [],
    hasMore: true,
    page: 1,
    pageSize: 10
  },

  onLoad() {
    this.loadCompanies();
  },

  onShow() {
    // 页面显示时刷新数据
    this.filterCompanies();
  },

  // 加载装修公司数据
  loadCompanies() {
    // 模拟数据，实际项目中应该从API获取
    const mockCompanies = [
      {
        id: 1,
        name: '华美装饰设计有限公司',
        logo: '/images/company1.png',
        rating: 4.8,
        reviewCount: 156,
        status: 'active',
        address: '北京市朝阳区建国路88号',
        phone: '010-88888888',
        styles: ['现代简约', '欧式豪华'],
        minPrice: 15,
        maxPrice: 80
      },
      {
        id: 2,
        name: '雅居装饰工程公司',
        logo: '/images/company2.png',
        rating: 4.6,
        reviewCount: 89,
        status: 'active',
        address: '北京市海淀区中关村大街1号',
        phone: '010-66666666',
        styles: ['中式古典', '现代简约'],
        minPrice: 20,
        maxPrice: 100
      },
      {
        id: 3,
        name: '欧派家居装饰',
        logo: '/images/company3.png',
        rating: 4.9,
        reviewCount: 234,
        status: 'active',
        address: '北京市西城区西单北大街120号',
        phone: '010-77777777',
        styles: ['欧式豪华', '北欧清新'],
        minPrice: 25,
        maxPrice: 150
      },
      {
        id: 4,
        name: '北欧风格装饰',
        logo: '/images/company4.png',
        rating: 4.7,
        reviewCount: 67,
        status: 'active',
        address: '北京市东城区王府井大街200号',
        phone: '010-55555555',
        styles: ['北欧清新', '现代简约'],
        minPrice: 18,
        maxPrice: 90
      },
      {
        id: 5,
        name: '中式古典装饰',
        logo: '/images/company5.png',
        rating: 4.5,
        reviewCount: 45,
        status: 'inactive',
        address: '北京市丰台区丰台路300号',
        phone: '010-44444444',
        styles: ['中式古典'],
        minPrice: 30,
        maxPrice: 120
      }
    ];

    this.setData({
      companies: mockCompanies,
      filteredCompanies: mockCompanies
    });
  },

  // 搜索输入处理
  onSearchInput(e) {
    this.setData({
      searchKeyword: e.detail.value
    });
    this.filterCompanies();
  },

  // 按风格筛选
  filterByStyle(e) {
    const style = e.currentTarget.dataset.style;
    this.setData({
      selectedStyle: style
    });
    this.filterCompanies();
  },

  // 筛选公司
  filterCompanies() {
    let filtered = this.data.companies;

    // 按关键词搜索（仅支持公司名称模糊匹配）
    if (this.data.searchKeyword) {
      const keyword = this.data.searchKeyword.toLowerCase();
      filtered = filtered.filter(company => 
        company.name.toLowerCase().includes(keyword)
      );
    }

    // 按风格筛选
    if (this.data.selectedStyle !== 'all') {
      filtered = filtered.filter(company => 
        company.styles.some(style => {
          const styleMap = {
            'modern': '现代简约',
            'chinese': '中式古典',
            'european': '欧式豪华',
            'nordic': '北欧清新'
          };
          return style === styleMap[this.data.selectedStyle];
        })
      );
    }

    this.setData({
      filteredCompanies: filtered
    });
  },

  // 跳转到公司详情页
  goToCompanyDetail(e) {
    const companyId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/company/company?id=${companyId}`
    });
  },

  // 拨打电话
  callCompany(e) {
    const phone = e.currentTarget.dataset.phone;
    wx.makePhoneCall({
      phoneNumber: phone,
      success: () => {
        console.log('拨打电话成功');
      },
      fail: () => {
        console.log('拨打电话失败');
      }
    });
  },

  // 加载更多
  loadMore() {
    // 实际项目中这里应该调用API加载更多数据
    wx.showToast({
      title: '暂无更多数据',
      icon: 'none'
    });
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadCompanies();
    this.filterCompanies();
    wx.stopPullDownRefresh();
  },

  // 上拉加载更多
  onReachBottom() {
    if (this.data.hasMore) {
      this.loadMore();
    }
  },

  // 页面分享功能
  onShareAppMessage() {
    return {
      title: '装修公司点评 - 找到最适合的装修公司',
      path: '/pages/index/index',
      imageUrl: '/images/share-cover.png'
    };
  },

  // 分享到朋友圈
  onShareTimeline() {
    return {
      title: '装修公司点评 - 专业装修公司推荐',
      imageUrl: '/images/share-cover.png'
    };
  }
});
