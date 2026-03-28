const salaryData = require('../data/salary-data.json');

const ROLE_NAME_MAPPING = {
  '产品经理': 'product-manager',
  '前端开发': 'software-engineer',
  '后端开发': 'software-engineer',
  '算法工程师': 'data-scientist',
  '测试工程师': 'software-engineer',
  '运营': 'product-manager',
  '投资分析师': 'data-scientist',
  '风控专员': 'data-scientist',
  '数据分析师': 'data-scientist',
  '客户经理': 'product-manager',
  '研发工程师': 'software-engineer',
  '临床监查员': 'software-engineer',
  '注册专员': 'product-manager',
  '质量工程师': 'software-engineer',
  '医学联络官': 'product-manager',
  '管理培训生': 'product-manager',
  '工程师': 'software-engineer',
  '行政专员': 'product-manager',
  '财务专员': 'data-scientist',
  '技术员': 'software-engineer',
  '软件工程师': 'software-engineer',
  '市场专员': 'product-manager',
  '销售代表': 'product-manager',
  '全栈工程师': 'software-engineer',
  '市场': 'product-manager',
  '设计师': 'ui-designer',
  '教师': 'product-manager',
  '研究员': 'data-scientist',
  '教务管理': 'product-manager',
  '课程设计': 'product-manager',
  '辅导员': 'product-manager',
  '生产管理': 'product-manager',
  '供应链': 'product-manager'
};

class SalaryService {
  getMarketData(role, location) {
    let roleId = role;
    if (ROLE_NAME_MAPPING[role]) {
      roleId = ROLE_NAME_MAPPING[role];
    }

    const roleData = salaryData.roles.find(r =>
      r.id === roleId || r.id === role || r.name.toLowerCase() === role.toLowerCase()
    );

    if (!roleData) {
      const fallbackRole = salaryData.roles.find(r => r.id === 'product-manager');
      if (fallbackRole) {
        const locationData = fallbackRole.locations[location.toLowerCase()] || fallbackRole.locations['beijing'];
        return {
          role: role,
          location: location,
          ...locationData
        };
      }
      throw new Error(`Role not found: ${role}`);
    }

    const locationData = roleData.locations[location.toLowerCase()];
    if (!locationData) {
      const firstLocation = Object.keys(roleData.locations)[0];
      const fallbackLocationData = roleData.locations[firstLocation];
      return {
        role: roleData.name,
        location: location,
        ...fallbackLocationData
      };
    }

    return {
      role: roleData.name,
      location: location,
      ...locationData
    };
  }

  getAllRoles() {
    return salaryData.roles.map(r => ({
      id: r.id,
      name: r.name,
      locations: Object.keys(r.locations)
    }));
  }

  getBossInfo(bossType) {
    return salaryData.bosses[bossType] || salaryData.bosses.neutral;
  }

  generateInitialOffer(marketData, bossType) {
    const { baseSalary } = marketData.ranges;
    let multiplier;

    switch(bossType) {
      case 'pushy':
        multiplier = 0.75;
        break;
      case 'supportive':
        multiplier = 0.90;
        break;
      default:
        multiplier = 0.82;
    }

    return Math.round(baseSalary.min + (baseSalary.max - baseSalary.min) * multiplier);
  }
}

module.exports = new SalaryService();
