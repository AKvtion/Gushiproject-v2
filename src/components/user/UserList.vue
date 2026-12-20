<template>
  <CrudManager :resource="resource" />
</template>

<script>
import CrudManager from '@/components/common/CrudManager.vue'
import { userResource } from '@/config/resources'

export default {
  name: 'UserList',
  components: { CrudManager },
  data() {
    return { resource: userResource }
  },
}
</script>
