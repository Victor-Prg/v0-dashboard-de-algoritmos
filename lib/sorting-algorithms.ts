// Tipos para os algoritmos de ordenação
export interface SortingStep {
  array: number[]
  comparing: number[]
  swapping: number[]
  sorted: number[]
  auxiliaryArrays?: { name: string; data: number[] }[]
  heapTree?: HeapNode[]
  currentLine: number
  description: string
}

export interface HeapNode {
  value: number
  index: number
  left?: number
  right?: number
}

export interface SortingResult {
  steps: SortingStep[]
  comparisons: number
  swaps: number
}

export interface AlgorithmInfo {
  name: string
  pseudocode: string[]
  timeComplexity: {
    best: string
    average: string
    worst: string
  }
  spaceComplexity: string
  explanation: string
}

// Informações dos algoritmos
export const algorithmsInfo: Record<string, AlgorithmInfo> = {
  bubble: {
    name: "Bubble Sort",
    pseudocode: [
      "para i de 0 até n-1:",
      "  para j de 0 até n-i-1:",
      "    se array[j] > array[j+1]:",
      "      trocar(array[j], array[j+1])",
    ],
    timeComplexity: {
      best: "O(n)",
      average: "O(n²)",
      worst: "O(n²)",
    },
    spaceComplexity: "O(1)",
    explanation:
      "Compara elementos adjacentes e os troca se estiverem na ordem errada. A cada passada, o maior elemento 'borbulha' para o final.",
  },
  selection: {
    name: "Selection Sort",
    pseudocode: [
      "para i de 0 até n-1:",
      "  min_idx = i",
      "  para j de i+1 até n:",
      "    se array[j] < array[min_idx]:",
      "      min_idx = j",
      "  trocar(array[i], array[min_idx])",
    ],
    timeComplexity: {
      best: "O(n²)",
      average: "O(n²)",
      worst: "O(n²)",
    },
    spaceComplexity: "O(1)",
    explanation:
      "Seleciona o menor elemento da porção não ordenada e o coloca no início. Repete até ordenar todo o array.",
  },
  insertion: {
    name: "Insertion Sort",
    pseudocode: [
      "para i de 1 até n:",
      "  chave = array[i]",
      "  j = i - 1",
      "  enquanto j >= 0 e array[j] > chave:",
      "    array[j+1] = array[j]",
      "    j = j - 1",
      "  array[j+1] = chave",
    ],
    timeComplexity: {
      best: "O(n)",
      average: "O(n²)",
      worst: "O(n²)",
    },
    spaceComplexity: "O(1)",
    explanation:
      "Constrói o array ordenado um elemento por vez, inserindo cada novo elemento na posição correta entre os já ordenados.",
  },
  merge: {
    name: "Merge Sort",
    pseudocode: [
      "mergeSort(array, inicio, fim):",
      "  se inicio < fim:",
      "    meio = (inicio + fim) / 2",
      "    mergeSort(array, inicio, meio)",
      "    mergeSort(array, meio+1, fim)",
      "    merge(array, inicio, meio, fim)",
    ],
    timeComplexity: {
      best: "O(n log n)",
      average: "O(n log n)",
      worst: "O(n log n)",
    },
    spaceComplexity: "O(n)",
    explanation:
      "Divide o array pela metade recursivamente até ter subarrays de tamanho 1, depois combina-os de forma ordenada.",
  },
  quick: {
    name: "Quick Sort",
    pseudocode: [
      "quickSort(array, baixo, alto):",
      "  se baixo < alto:",
      "    pivo = particionar(array, baixo, alto)",
      "    quickSort(array, baixo, pivo-1)",
      "    quickSort(array, pivo+1, alto)",
    ],
    timeComplexity: {
      best: "O(n log n)",
      average: "O(n log n)",
      worst: "O(n²)",
    },
    spaceComplexity: "O(log n)",
    explanation:
      "Escolhe um pivô, particiona o array em elementos menores e maiores que o pivô, e ordena recursivamente cada partição.",
  },
  heap: {
    name: "Heap Sort",
    pseudocode: [
      "construirHeapMax(array)",
      "para i de n-1 até 1:",
      "  trocar(array[0], array[i])",
      "  heapify(array, 0, i)",
    ],
    timeComplexity: {
      best: "O(n log n)",
      average: "O(n log n)",
      worst: "O(n log n)",
    },
    spaceComplexity: "O(1)",
    explanation:
      "Constrói um heap máximo, depois extrai o maior elemento repetidamente, reconstruindo o heap após cada extração.",
  },
}

// Implementações dos algoritmos

export function bubbleSort(arr: number[]): SortingResult {
  const array = [...arr]
  const n = array.length
  const steps: SortingStep[] = []
  let comparisons = 0
  let swaps = 0
  const sorted: number[] = []

  steps.push({
    array: [...array],
    comparing: [],
    swapping: [],
    sorted: [],
    currentLine: 0,
    description: "Iniciando Bubble Sort...",
  })

  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      comparisons++
      steps.push({
        array: [...array],
        comparing: [j, j + 1],
        swapping: [],
        sorted: [...sorted],
        currentLine: 2,
        description: `Comparando índices ${j} e ${j + 1}: ${array[j]} vs ${array[j + 1]}`,
      })

      if (array[j] > array[j + 1]) {
        swaps++
        ;[array[j], array[j + 1]] = [array[j + 1], array[j]]
        steps.push({
          array: [...array],
          comparing: [],
          swapping: [j, j + 1],
          sorted: [...sorted],
          currentLine: 3,
          description: `Trocando ${array[j + 1]} com ${array[j]}`,
        })
      }
    }
    sorted.unshift(n - 1 - i)
  }
  sorted.unshift(0)

  steps.push({
    array: [...array],
    comparing: [],
    swapping: [],
    sorted: Array.from({ length: n }, (_, i) => i),
    currentLine: 0,
    description: "Ordenação concluída!",
  })

  return { steps, comparisons, swaps }
}

export function selectionSort(arr: number[]): SortingResult {
  const array = [...arr]
  const n = array.length
  const steps: SortingStep[] = []
  let comparisons = 0
  let swaps = 0
  const sorted: number[] = []

  steps.push({
    array: [...array],
    comparing: [],
    swapping: [],
    sorted: [],
    currentLine: 0,
    description: "Iniciando Selection Sort...",
  })

  for (let i = 0; i < n - 1; i++) {
    let minIdx = i

    steps.push({
      array: [...array],
      comparing: [i],
      swapping: [],
      sorted: [...sorted],
      currentLine: 1,
      description: `Procurando o menor elemento a partir do índice ${i}`,
    })

    for (let j = i + 1; j < n; j++) {
      comparisons++
      steps.push({
        array: [...array],
        comparing: [minIdx, j],
        swapping: [],
        sorted: [...sorted],
        currentLine: 3,
        description: `Comparando índice ${j} (${array[j]}) com mínimo atual ${minIdx} (${array[minIdx]})`,
      })

      if (array[j] < array[minIdx]) {
        minIdx = j
        steps.push({
          array: [...array],
          comparing: [minIdx],
          swapping: [],
          sorted: [...sorted],
          currentLine: 4,
          description: `Novo mínimo encontrado no índice ${minIdx}: ${array[minIdx]}`,
        })
      }
    }

    if (minIdx !== i) {
      swaps++
      ;[array[i], array[minIdx]] = [array[minIdx], array[i]]
      steps.push({
        array: [...array],
        comparing: [],
        swapping: [i, minIdx],
        sorted: [...sorted],
        currentLine: 5,
        description: `Trocando índice ${i} com ${minIdx}`,
      })
    }
    sorted.push(i)
  }
  sorted.push(n - 1)

  steps.push({
    array: [...array],
    comparing: [],
    swapping: [],
    sorted: Array.from({ length: n }, (_, i) => i),
    currentLine: 0,
    description: "Ordenação concluída!",
  })

  return { steps, comparisons, swaps }
}

export function insertionSort(arr: number[]): SortingResult {
  const array = [...arr]
  const n = array.length
  const steps: SortingStep[] = []
  let comparisons = 0
  let swaps = 0
  const sorted: number[] = [0]

  steps.push({
    array: [...array],
    comparing: [],
    swapping: [],
    sorted: [0],
    currentLine: 0,
    description: "Iniciando Insertion Sort... Primeiro elemento já está ordenado.",
  })

  for (let i = 1; i < n; i++) {
    const key = array[i]
    let j = i - 1

    steps.push({
      array: [...array],
      comparing: [i],
      swapping: [],
      sorted: [...sorted],
      currentLine: 1,
      description: `Inserindo elemento ${key} (índice ${i}) na posição correta`,
    })

    while (j >= 0 && array[j] > key) {
      comparisons++
      steps.push({
        array: [...array],
        comparing: [j, j + 1],
        swapping: [],
        sorted: [...sorted],
        currentLine: 3,
        description: `Comparando ${array[j]} com chave ${key}`,
      })

      swaps++
      array[j + 1] = array[j]
      steps.push({
        array: [...array],
        comparing: [],
        swapping: [j, j + 1],
        sorted: [...sorted],
        currentLine: 4,
        description: `Movendo ${array[j]} para a direita`,
      })
      j--
    }

    if (j >= 0) comparisons++

    array[j + 1] = key
    sorted.push(i)
    steps.push({
      array: [...array],
      comparing: [],
      swapping: [j + 1],
      sorted: [...sorted],
      currentLine: 6,
      description: `Inserindo ${key} na posição ${j + 1}`,
    })
  }

  steps.push({
    array: [...array],
    comparing: [],
    swapping: [],
    sorted: Array.from({ length: n }, (_, i) => i),
    currentLine: 0,
    description: "Ordenação concluída!",
  })

  return { steps, comparisons, swaps }
}

export function mergeSort(arr: number[]): SortingResult {
  const array = [...arr]
  const n = array.length
  const steps: SortingStep[] = []
  let comparisons = 0
  let swaps = 0

  steps.push({
    array: [...array],
    comparing: [],
    swapping: [],
    sorted: [],
    auxiliaryArrays: [],
    currentLine: 0,
    description: "Iniciando Merge Sort...",
  })

  function merge(start: number, mid: number, end: number) {
    const left = array.slice(start, mid + 1)
    const right = array.slice(mid + 1, end + 1)

    steps.push({
      array: [...array],
      comparing: [],
      swapping: [],
      sorted: [],
      auxiliaryArrays: [
        { name: "Esquerda", data: left },
        { name: "Direita", data: right },
      ],
      currentLine: 5,
      description: `Mesclando subarrays [${start}..${mid}] e [${mid + 1}..${end}]`,
    })

    let i = 0,
      j = 0,
      k = start

    while (i < left.length && j < right.length) {
      comparisons++
      steps.push({
        array: [...array],
        comparing: [start + i, mid + 1 + j],
        swapping: [],
        sorted: [],
        auxiliaryArrays: [
          { name: "Esquerda", data: left },
          { name: "Direita", data: right },
        ],
        currentLine: 5,
        description: `Comparando ${left[i]} com ${right[j]}`,
      })

      if (left[i] <= right[j]) {
        array[k] = left[i]
        i++
      } else {
        array[k] = right[j]
        j++
      }
      swaps++
      steps.push({
        array: [...array],
        comparing: [],
        swapping: [k],
        sorted: [],
        auxiliaryArrays: [
          { name: "Esquerda", data: left },
          { name: "Direita", data: right },
        ],
        currentLine: 5,
        description: `Colocando ${array[k]} na posição ${k}`,
      })
      k++
    }

    while (i < left.length) {
      array[k] = left[i]
      swaps++
      steps.push({
        array: [...array],
        comparing: [],
        swapping: [k],
        sorted: [],
        currentLine: 5,
        description: `Copiando restante da esquerda: ${left[i]}`,
      })
      i++
      k++
    }

    while (j < right.length) {
      array[k] = right[j]
      swaps++
      steps.push({
        array: [...array],
        comparing: [],
        swapping: [k],
        sorted: [],
        currentLine: 5,
        description: `Copiando restante da direita: ${right[j]}`,
      })
      j++
      k++
    }
  }

  function mergeSortRecursive(start: number, end: number) {
    if (start < end) {
      const mid = Math.floor((start + end) / 2)

      steps.push({
        array: [...array],
        comparing: Array.from({ length: mid - start + 1 }, (_, i) => start + i),
        swapping: [],
        sorted: [],
        currentLine: 2,
        description: `Dividindo array: processando metade esquerda [${start}..${mid}]`,
      })

      mergeSortRecursive(start, mid)

      steps.push({
        array: [...array],
        comparing: Array.from({ length: end - mid }, (_, i) => mid + 1 + i),
        swapping: [],
        sorted: [],
        currentLine: 3,
        description: `Dividindo array: processando metade direita [${mid + 1}..${end}]`,
      })

      mergeSortRecursive(mid + 1, end)
      merge(start, mid, end)
    }
  }

  mergeSortRecursive(0, n - 1)

  steps.push({
    array: [...array],
    comparing: [],
    swapping: [],
    sorted: Array.from({ length: n }, (_, i) => i),
    currentLine: 0,
    description: "Ordenação concluída!",
  })

  return { steps, comparisons, swaps }
}

export function quickSort(arr: number[]): SortingResult {
  const array = [...arr]
  const n = array.length
  const steps: SortingStep[] = []
  let comparisons = 0
  let swaps = 0

  steps.push({
    array: [...array],
    comparing: [],
    swapping: [],
    sorted: [],
    currentLine: 0,
    description: "Iniciando Quick Sort...",
  })

  function partition(low: number, high: number): number {
    const pivot = array[high]

    steps.push({
      array: [...array],
      comparing: [high],
      swapping: [],
      sorted: [],
      currentLine: 2,
      description: `Pivô selecionado: ${pivot} (índice ${high})`,
    })

    let i = low - 1

    for (let j = low; j < high; j++) {
      comparisons++
      steps.push({
        array: [...array],
        comparing: [j, high],
        swapping: [],
        sorted: [],
        currentLine: 2,
        description: `Comparando ${array[j]} com pivô ${pivot}`,
      })

      if (array[j] < pivot) {
        i++
        if (i !== j) {
          swaps++
          ;[array[i], array[j]] = [array[j], array[i]]
          steps.push({
            array: [...array],
            comparing: [],
            swapping: [i, j],
            sorted: [],
            currentLine: 2,
            description: `Trocando ${array[j]} com ${array[i]}`,
          })
        }
      }
    }

    if (i + 1 !== high) {
      swaps++
      ;[array[i + 1], array[high]] = [array[high], array[i + 1]]
      steps.push({
        array: [...array],
        comparing: [],
        swapping: [i + 1, high],
        sorted: [],
        currentLine: 2,
        description: `Colocando pivô na posição correta ${i + 1}`,
      })
    }

    return i + 1
  }

  function quickSortRecursive(low: number, high: number) {
    if (low < high) {
      const pivotIndex = partition(low, high)

      steps.push({
        array: [...array],
        comparing: [],
        swapping: [],
        sorted: [pivotIndex],
        currentLine: 3,
        description: `Pivô ${array[pivotIndex]} está na posição final ${pivotIndex}`,
      })

      quickSortRecursive(low, pivotIndex - 1)
      quickSortRecursive(pivotIndex + 1, high)
    }
  }

  quickSortRecursive(0, n - 1)

  steps.push({
    array: [...array],
    comparing: [],
    swapping: [],
    sorted: Array.from({ length: n }, (_, i) => i),
    currentLine: 0,
    description: "Ordenação concluída!",
  })

  return { steps, comparisons, swaps }
}

export function heapSort(arr: number[]): SortingResult {
  const array = [...arr]
  const n = array.length
  const steps: SortingStep[] = []
  let comparisons = 0
  let swaps = 0

  function buildHeapTree(heapSize: number): HeapNode[] {
    const nodes: HeapNode[] = []
    for (let i = 0; i < heapSize; i++) {
      const node: HeapNode = {
        value: array[i],
        index: i,
      }
      const leftChild = 2 * i + 1
      const rightChild = 2 * i + 2
      if (leftChild < heapSize) node.left = leftChild
      if (rightChild < heapSize) node.right = rightChild
      nodes.push(node)
    }
    return nodes
  }

  steps.push({
    array: [...array],
    comparing: [],
    swapping: [],
    sorted: [],
    heapTree: buildHeapTree(n),
    currentLine: 0,
    description: "Iniciando Heap Sort... Construindo heap máximo.",
  })

  function heapify(heapSize: number, i: number) {
    let largest = i
    const left = 2 * i + 1
    const right = 2 * i + 2

    if (left < heapSize) {
      comparisons++
      steps.push({
        array: [...array],
        comparing: [i, left],
        swapping: [],
        sorted: [],
        heapTree: buildHeapTree(heapSize),
        currentLine: 3,
        description: `Comparando pai ${array[i]} (${i}) com filho esquerdo ${array[left]} (${left})`,
      })

      if (array[left] > array[largest]) {
        largest = left
      }
    }

    if (right < heapSize) {
      comparisons++
      steps.push({
        array: [...array],
        comparing: [i, right],
        swapping: [],
        sorted: [],
        heapTree: buildHeapTree(heapSize),
        currentLine: 3,
        description: `Comparando maior ${array[largest]} (${largest}) com filho direito ${array[right]} (${right})`,
      })

      if (array[right] > array[largest]) {
        largest = right
      }
    }

    if (largest !== i) {
      swaps++
      ;[array[i], array[largest]] = [array[largest], array[i]]
      steps.push({
        array: [...array],
        comparing: [],
        swapping: [i, largest],
        sorted: [],
        heapTree: buildHeapTree(heapSize),
        currentLine: 3,
        description: `Trocando ${array[largest]} com ${array[i]}`,
      })

      heapify(heapSize, largest)
    }
  }

  // Construir heap máximo
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    heapify(n, i)
  }

  steps.push({
    array: [...array],
    comparing: [],
    swapping: [],
    sorted: [],
    heapTree: buildHeapTree(n),
    currentLine: 0,
    description: "Heap máximo construído! Iniciando extração.",
  })

  const sorted: number[] = []

  // Extrair elementos do heap
  for (let i = n - 1; i > 0; i--) {
    swaps++
    ;[array[0], array[i]] = [array[i], array[0]]
    sorted.unshift(i)

    steps.push({
      array: [...array],
      comparing: [],
      swapping: [0, i],
      sorted: [...sorted],
      heapTree: buildHeapTree(i),
      currentLine: 2,
      description: `Extraindo máximo ${array[i]} para posição ${i}`,
    })

    heapify(i, 0)
  }

  sorted.unshift(0)

  steps.push({
    array: [...array],
    comparing: [],
    swapping: [],
    sorted: Array.from({ length: n }, (_, i) => i),
    heapTree: [],
    currentLine: 0,
    description: "Ordenação concluída!",
  })

  return { steps, comparisons, swaps }
}

// Função para executar algoritmo por nome
export function runAlgorithm(name: string, arr: number[]): SortingResult {
  switch (name) {
    case "bubble":
      return bubbleSort(arr)
    case "selection":
      return selectionSort(arr)
    case "insertion":
      return insertionSort(arr)
    case "merge":
      return mergeSort(arr)
    case "quick":
      return quickSort(arr)
    case "heap":
      return heapSort(arr)
    default:
      return bubbleSort(arr)
  }
}
