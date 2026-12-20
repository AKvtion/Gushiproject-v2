import Vue from 'vue'
// Element UI 的主入口是未提供 ESM module 字段的 CommonJS 包，
// 从 'element-ui' 整体导入会把所有组件打进来。这里按组件入口导入以便 tree-shaking。
import Alert from 'element-ui/lib/alert'
import Aside from 'element-ui/lib/aside'
import Breadcrumb from 'element-ui/lib/breadcrumb'
import BreadcrumbItem from 'element-ui/lib/breadcrumb-item'
import Button from 'element-ui/lib/button'
import Card from 'element-ui/lib/card'
import Container from 'element-ui/lib/container'
import Dialog from 'element-ui/lib/dialog'
import Dropdown from 'element-ui/lib/dropdown'
import DropdownItem from 'element-ui/lib/dropdown-item'
import DropdownMenu from 'element-ui/lib/dropdown-menu'
import Footer from 'element-ui/lib/footer'
import Form from 'element-ui/lib/form'
import FormItem from 'element-ui/lib/form-item'
import Header from 'element-ui/lib/header'
import Input from 'element-ui/lib/input'
import Link from 'element-ui/lib/link'
import Main from 'element-ui/lib/main'
import Menu from 'element-ui/lib/menu'
import MenuItem from 'element-ui/lib/menu-item'
import MenuItemGroup from 'element-ui/lib/menu-item-group'
import Message from 'element-ui/lib/message'
import MessageBox from 'element-ui/lib/message-box'
import Option from 'element-ui/lib/option'
import Pagination from 'element-ui/lib/pagination'
import Select from 'element-ui/lib/select'
import Submenu from 'element-ui/lib/submenu'
import Table from 'element-ui/lib/table'
import TableColumn from 'element-ui/lib/table-column'
import 'element-ui/lib/theme-chalk/index.css'

const components = [
  Alert,
  Aside,
  Breadcrumb,
  BreadcrumbItem,
  Button,
  Card,
  Container,
  Dialog,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  Footer,
  Form,
  FormItem,
  Header,
  Input,
  Link,
  Main,
  Menu,
  MenuItem,
  MenuItemGroup,
  Option,
  Pagination,
  Select,
  Submenu,
  Table,
  TableColumn,
]

components.forEach((component) => Vue.use(component))

Vue.prototype.$message = Message
Vue.prototype.$msgbox = MessageBox
Vue.prototype.$alert = MessageBox.alert
Vue.prototype.$confirm = MessageBox.confirm
Vue.prototype.$prompt = MessageBox.prompt
