'use client'

import { useLayoutEffect } from 'react'

const _useClientLayoutEffect = globalThis?.document ? useLayoutEffect : () => {}
