<template>
  <div class="crud-manager">
    <el-form
      v-if="resource.search"
      :inline="true"
      :model="query"
      class="search-form"
      size="small"
      @submit.native.prevent
    >
      <el-form-item :label="resource.search.label">
        <el-input
          v-model="query[resource.search.prop]"
          :placeholder="resource.search.placeholder"
          clearable
          @keyup.enter.native="runSearch"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" round :loading="loading" @click="runSearch">查询</el-button>
      </el-form-item>
      <el-form-item>
        <el-button type="success" round @click="openCreate">新增</el-button>
      </el-form-item>
      <el-form-item>
        <el-button type="info" round @click="resetSearch">重置</el-button>
      </el-form-item>
    </el-form>

    <div v-else class="toolbar">
      <el-button type="success" round @click="openCreate">新增</el-button>
    </div>

    <div v-if="loading" class="loading-tip" role="status">加载中…</div>

    <el-table
      :data="visibleRows"
      border
      style="width: 100%"
      :row-key="resource.rowKey"
      :empty-text="loading ? '加载中…' : '暂无数据'"
    >
      <el-table-column label="序号" width="64" align="center">
        <template slot-scope="scope">
          {{ offset + scope.$index + 1 }}
        </template>
      </el-table-column>

      <el-table-column
        v-for="column in resource.columns"
        :key="column.prop"
        :prop="column.prop"
        :label="column.label"
        :width="column.width"
        :min-width="column.minWidth"
        :align="column.align || 'center'"
        :show-overflow-tooltip="column.showOverflowTooltip === true"
      >
        <template slot-scope="scope">
          <template v-if="column.type === 'image'">
            <img
              v-if="safeImage(scope.row[column.prop])"
              class="carousel-image"
              :src="safeImage(scope.row[column.prop])"
              :alt="column.label"
              loading="lazy"
              referrerpolicy="no-referrer"
            />
            <span v-else class="invalid-value">图片地址无效</span>
          </template>
          <template v-else-if="column.type === 'link'">
            <a
              v-if="safeLink(scope.row[column.prop])"
              class="external-link"
              :href="safeLink(scope.row[column.prop])"
              target="_blank"
              rel="noopener noreferrer"
            >{{ scope.row[column.prop] }}</a>
            <span v-else>{{ scope.row[column.prop] || '-' }}</span>
          </template>
          <template v-else>{{ formatCell(scope.row, column) }}</template>
        </template>
      </el-table-column>

      <el-table-column label="操作" align="center" width="130" fixed="right">
        <template slot-scope="scope">
          <el-button
            type="warning"
            size="mini"
            icon="el-icon-edit"
            :aria-label="'编辑' + resource.entityName"
            @click="openEdit(scope.row)"
          />
          <el-button
            type="danger"
            size="mini"
            icon="el-icon-delete"
            :aria-label="'删除' + resource.entityName"
            @click="confirmRemove(scope.row)"
          />
        </template>
      </el-table-column>
    </el-table>

    <el-pagination
      background
      class="pagination"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
      :current-page.sync="currentPage"
      :page-sizes="[5, 10, 20, 30, 50]"
      :page-size="pageSize"
      layout="total, sizes, prev, pager, next, jumper"
      :total="total"
    />

    <el-dialog
      :title="dialogTitle"
      :visible.sync="dialogVisible"
      :width="resource.dialogWidth || '720px'"
      :close-on-click-modal="false"
      custom-class="crud-dialog"
      @closed="resetDialogState"
    >
      <el-form
        ref="crudForm"
        :model="form"
        :rules="rules"
        label-width="100px"
        @submit.native.prevent
      >
        <el-form-item
          v-for="field in visibleFields"
          :key="field.prop"
          :label="field.label"
          :prop="field.prop"
        >
          <el-input
            v-if="field.type === 'textarea'"
            v-model="form[field.prop]"
            type="textarea"
            :autosize="{ minRows: 2, maxRows: 8 }"
            :placeholder="field.placeholder || ''"
            :autocomplete="field.autocomplete || 'off'"
            :maxlength="field.maxlength"
          />
          <el-select
            v-else-if="field.type === 'select'"
            v-model="form[field.prop]"
            :placeholder="field.placeholder || '请选择'"
          >
            <el-option
              v-for="option in field.options"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
          <el-input
            v-else
            v-model="form[field.prop]"
            :type="field.type === 'password' ? 'password' : 'text'"
            :placeholder="field.placeholder || ''"
            :autocomplete="field.autocomplete || (field.type === 'password' ? 'new-password' : 'off')"
            :maxlength="field.maxlength"
          />
        </el-form-item>
      </el-form>

      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitForm">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { normalizeList } from '@/utils/response'
import { buildPayload, buildRules } from '@/utils/crud'
import { safeImageUrl, safeExternalUrl } from '@/utils/url'

export default {
  name: 'CrudManager',
  props: {
    resource: {
      type: Object,
      required: true,
    },
  },
  data() {
    return {
      rows: [],
      total: 0,
      currentPage: 1,
      pageSize: 10,
      loading: false,
      searchMode: false,
      query: {},
      requestId: 0,
      dialogVisible: false,
      isEdit: false,
      form: {},
      submitting: false,
    }
  },
  computed: {
    fields() {
      return this.resource.fields || []
    },
    visibleFields() {
      return this.isEdit ? this.fields.filter((field) => field.showOnEdit !== false) : this.fields
    },
    rules() {
      return buildRules(this.visibleFields)
    },
    visibleRows() {
      if (!this.searchMode) return this.rows
      const start = (this.currentPage - 1) * this.pageSize
      return this.rows.slice(start, start + this.pageSize)
    },
    offset() {
      return (this.currentPage - 1) * this.pageSize
    },
    dialogTitle() {
      return `${this.isEdit ? '修改' : '添加'}${this.resource.entityName}`
    },
  },
  created() {
    this.resetQuery()
    this.fetchServerPage()
  },
  methods: {
    resetQuery() {
      const query = {}
      if (this.resource.search) query[this.resource.search.prop] = ''
      this.query = query
    },
    async fetchServerPage() {
      const requestId = ++this.requestId
      this.loading = true
      try {
        const response = await this.resource.api.list({
          pageNum: this.currentPage,
          pageSize: this.pageSize,
        })
        if (requestId !== this.requestId) return

        const { list, total } = normalizeList(response)
        const lastPage = Math.max(1, Math.ceil(total / this.pageSize))
        if (this.currentPage > lastPage) {
          this.currentPage = lastPage
          await this.fetchServerPage()
          return
        }
        this.rows = list
        this.total = total
      } catch {
        // 请求拦截器已经向用户展示具体错误。
      } finally {
        if (requestId === this.requestId) this.loading = false
      }
    },
    async fetchSearchResults() {
      const requestId = ++this.requestId
      this.loading = true
      try {
        const response = await this.resource.api.search({ ...this.query })
        if (requestId !== this.requestId) return

        const { list, total } = normalizeList(response)
        this.rows = list
        this.total = total
        const lastPage = Math.max(1, Math.ceil(total / this.pageSize))
        if (this.currentPage > lastPage) this.currentPage = lastPage
      } catch {
        // 请求拦截器已经向用户展示具体错误。
      } finally {
        if (requestId === this.requestId) this.loading = false
      }
    },
    runSearch() {
      if (!this.resource.search) return
      const queryKey = this.resource.search.prop
      const keyword = String(this.query[queryKey] || '').trim()
      if (!keyword) {
        this.resetSearch()
        return
      }
      this.query = { ...this.query, [queryKey]: keyword }
      this.searchMode = true
      this.currentPage = 1
      this.fetchSearchResults()
    },
    resetSearch() {
      this.searchMode = false
      this.currentPage = 1
      this.resetQuery()
      this.fetchServerPage()
    },
    handleCurrentChange(page) {
      this.currentPage = page
      if (!this.searchMode) this.fetchServerPage()
    },
    handleSizeChange(size) {
      this.pageSize = size
      this.currentPage = 1
      if (!this.searchMode) this.fetchServerPage()
    },
    async reloadAfterMutation() {
      if (this.searchMode) {
        await this.fetchSearchResults()
      } else {
        await this.fetchServerPage()
      }
    },
    openCreate() {
      this.form = this.resource.createForm()
      this.isEdit = false
      this.dialogVisible = true
      this.clearValidation()
    },
    openEdit(row) {
      this.form = this.resource.toEditForm
        ? this.resource.toEditForm(row)
        : { ...this.resource.createForm(), ...row }
      this.isEdit = true
      this.dialogVisible = true
      this.clearValidation()
    },
    clearValidation() {
      this.$nextTick(() => {
        if (this.$refs.crudForm) this.$refs.crudForm.clearValidate()
      })
    },
    resetDialogState() {
      this.isEdit = false
      this.submitting = false
      this.form = this.resource.createForm()
    },
    submitForm() {
      if (!this.$refs.crudForm) return
      this.$refs.crudForm.validate(async (valid) => {
        if (!valid) return

        this.submitting = true
        try {
          const payload = buildPayload(this.form, this.fields, this.isEdit, this.resource.rowKey)
          if (this.isEdit) {
            await this.resource.api.update(payload)
          } else {
            await this.resource.api.add(payload)
          }
          const messageKey = this.isEdit ? 'edit' : 'add'
          this.$message.success(this.resource.successMessages[messageKey])
          this.dialogVisible = false
          await this.reloadAfterMutation()
        } catch {
          // 请求拦截器已经向用户展示具体错误；保留弹窗方便修正后重试。
        } finally {
          this.submitting = false
        }
      })
    },
    confirmRemove(row) {
      const id = row[this.resource.rowKey]
      if (id === undefined || id === null) return

      this.$confirm(`确定要删除这条${this.resource.entityName}记录吗？`, '删除确认', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      })
        .then(async () => {
          const wasLastRowOnPage = this.visibleRows.length === 1 && this.currentPage > 1
          try {
            await this.resource.api.remove(id)
            this.$message.success(this.resource.successMessages.remove)
            if (!this.searchMode && wasLastRowOnPage) this.currentPage -= 1
            await this.reloadAfterMutation()
          } catch {
            // 请求拦截器已经向用户展示具体错误。
          }
        })
        .catch(() => {
          // 用户取消删除，无需处理。
        })
    },
    formatCell(row, column) {
      const value = row[column.prop]
      if (typeof column.formatter === 'function') return column.formatter(value, row)
      return value === null || value === undefined || value === '' ? '-' : String(value)
    },
    safeImage(value) {
      return safeImageUrl(value)
    },
    safeLink(value) {
      return safeExternalUrl(value)
    },
  },
}
</script>

<style lang="scss">
.crud-manager {
  .search-form,
  .toolbar {
    text-align: left;
  }
  .toolbar {
    margin-bottom: 12px;
  }
  .loading-tip {
    margin-bottom: 8px;
    color: #909399;
    text-align: left;
  }
  .carousel-image {
    display: block;
    width: 150px;
    height: 150px;
    margin: 0 auto;
    object-fit: cover;
    border-radius: 4px;
  }
  .invalid-value {
    color: #f56c6c;
  }
  .external-link {
    color: #409eff;
    word-break: break-all;
  }
  .pagination {
    margin-top: 20px;
    text-align: left;
  }
}
.crud-dialog {
  max-width: calc(100vw - 32px);
  .el-select {
    width: 100%;
  }
}
</style>
