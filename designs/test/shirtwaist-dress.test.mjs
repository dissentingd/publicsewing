import { ShirtwaistDress } from '../shirtwaist-dress/src/index.mjs'
import { testYoke, checkBodiceWaist } from './yoke-checks.mjs'

testYoke('shirtwaist dress', ShirtwaistDress, {
  default: {},
  shortSleeves: { sleeves: 'short' },
  variant: { neckFinish: 'band', sleeves: 'short', opening: 'back', gathers: 1.2, skirtLength: 0.9 },
}, (pattern) => checkBodiceWaist(pattern, 'shirtwaistdress'))
