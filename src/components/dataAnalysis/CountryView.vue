<template>
  <div class="data-view">
    <el-card>
      <div ref="countryChart" class="chart" />
    </el-card>
    <el-card>
      <div ref="countChart" class="chart" />
    </el-card>
  </div>
</template>

<script>
import * as echarts from 'echarts/core'
import { GaugeChart, PieChart } from 'echarts/charts'
import { LegendComponent, TitleComponent, ToolboxComponent, TooltipComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import { getCountryStats, getContentCount } from '@/api/dataApi'

echarts.use([
  GaugeChart,
  PieChart,
  LegendComponent,
  TitleComponent,
  ToolboxComponent,
  TooltipComponent,
  CanvasRenderer,
])

export default {
  name: 'CountryView',
  mounted() {
    this.charts = []
    window.addEventListener('resize', this.resizeCharts)
    this.loadCharts()
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.resizeCharts)
    this.disposeCharts()
  },
  methods: {
    async loadCharts() {
      try {
        const [countryStats, contentCount] = await Promise.all([getCountryStats(), getContentCount()])
        if (this._isDestroyed) return

        const countrySeries = countryStats && Array.isArray(countryStats.series) ? countryStats.series : []
        const countSeries = contentCount && contentCount.series
        this.drawCountry(countrySeries)
        this.drawCount(countSeries)
      } catch {
        // 错误消息由请求拦截器统一展示。
      }
    },
    initChart(element) {
      if (!element) return null
      const existing = echarts.getInstanceByDom(element)
      if (existing) return existing
      const chart = echarts.init(element)
      this.charts.push(chart)
      return chart
    },
    drawCountry(series) {
      const chart = this.initChart(this.$refs.countryChart)
      if (!chart) return

      const data = series.map((item) => ({
        name: item.name || '未知',
        value: Number(item.value) || 0,
      }))
      chart.setOption({
        title: {
          text: '各朝代古诗数量',
          left: 'center',
        },
        tooltip: {
          trigger: 'item',
          formatter: '{a} <br/>{b}：{c} 首（{d}%）',
        },
        legend: {
          type: 'scroll',
          bottom: 0,
        },
        toolbox: {
          show: true,
          feature: {
            restore: { show: true },
            saveAsImage: { show: true },
          },
        },
        series: [
          {
            name: '古诗数量',
            type: 'pie',
            radius: ['28%', '65%'],
            center: ['50%', '47%'],
            roseType: 'area',
            itemStyle: { borderRadius: 6 },
            data,
          },
        ],
      })
    },
    drawCount(series) {
      const chart = this.initChart(this.$refs.countChart)
      if (!chart) return

      const rawValue = series && typeof series === 'object' ? series.value : series
      const count = Number(rawValue) || 0
      chart.setOption({
        title: {
          text: '古诗总数',
          left: 'center',
        },
        tooltip: {
          formatter: '{b}：{c} 首',
        },
        series: [
          {
            name: '古诗数量',
            type: 'gauge',
            min: 0,
            max: Math.max(100, Math.ceil(count * 1.2)),
            progress: { show: true },
            detail: {
              valueAnimation: true,
              formatter: '{value} 首',
            },
            data: [{ value: count, name: '古诗总数' }],
          },
        ],
      })
    },
    resizeCharts() {
      if (!this.charts) return
      this.charts.forEach((chart) => chart.resize())
    },
    disposeCharts() {
      if (!this.charts) return
      this.charts.forEach((chart) => chart.dispose())
      this.charts = []
    },
  },
}
</script>

<style lang="scss" scoped>
.data-view {
  width: 100%;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 16px;
  .el-card {
    flex: 1 1 420px;
    min-width: 0;
    .chart {
      width: 100%;
      height: 500px;
    }
  }
}
@media only screen and (max-width: 900px) {
  .data-view .el-card .chart {
    height: 380px;
  }
}
</style>
