import { WaistCincher } from '../waist-cincher/src/index.mjs'
import { testCorset } from './corset-checks.mjs'

testCorset('waist-cincher', WaistCincher, ['front', 'sideFront', 'side', 'sideBack', 'back'])
