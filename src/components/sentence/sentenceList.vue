<template>
  <CrudManager :resource="resource" />
</template>

<script>
import CrudManager from '@/components/common/CrudManager.vue'
import { sentenceResource } from '@/config/resources'

export default {
  name: 'SentenceList',
  components: { CrudManager },
  data() {
    return { resource: sentenceResource }
  },
}
</script>
