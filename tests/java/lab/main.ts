/** A page with nothing on it but the Java engine, for the scripts next door to drive. */
import { java } from '../../../src/engine/java'
import { judge } from './judge'

Object.assign(window, { java, judge })
