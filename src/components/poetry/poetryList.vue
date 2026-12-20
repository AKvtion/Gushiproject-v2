<template>
  <CrudManager :resource="resource" />
</template>

<script>
import CrudManager from '@/components/common/CrudManager.vue'
import { poetryResource } from '@/config/resources'

export default {
  name: 'PoetryList',
  components: { CrudManager },
  data() {
    return { resource: poetryResource }
  },
}
</script>
