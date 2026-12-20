<template>
  <CrudManager :resource="resource" />
</template>

<script>
import CrudManager from '@/components/common/CrudManager.vue'
import { carouselResource } from '@/config/resources'

export default {
  name: 'CarouselList',
  components: { CrudManager },
  data() {
    return { resource: carouselResource }
  },
}
</script>
