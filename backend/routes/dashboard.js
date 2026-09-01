const express = require('express')
const router = express.Router()

router.get('/', (req, res) => {
  res.json({
    kpis: {
      mrr: 24800, mrrGrowth: 18.4, users: 1247, usersGrowth: 12.1,
      churnRate: 2.1, nps: 67, runway: 14, burnRate: 45000,
    },
    revenueData: [
      { month: 'Mar', mrr: 8200, arr: 98400, customers: 612 },
      { month: 'Apr', mrr: 10500, arr: 126000, customers: 728 },
      { month: 'May', mrr: 13800, arr: 165600, customers: 854 },
      { month: 'Jun', mrr: 16200, arr: 194400, customers: 967 },
      { month: 'Jul', mrr: 20900, arr: 250800, customers: 1098 },
      { month: 'Aug', mrr: 24800, arr: 297600, customers: 1247 },
    ],
  })
})

module.exports = router
