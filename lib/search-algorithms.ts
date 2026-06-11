import type { PokemonData, SearchAlgorithmName, SearchMode } from "@/lib/types"

export interface SearchStep {
  indices: number[]
  currentIndex: number | null
  rangeStart: number | null
  rangeMid: number | null
  rangeEnd: number | null
  discarded: number[]
  found: number[]
  currentLine: number
  description: string
  comparisons: number
}

export interface SearchResult {
  steps: SearchStep[]
  comparisons: number
  foundIndices: number[]
}

export interface SearchAlgorithmInfo {
  name: string
  pseudocode: string[]
  timeComplexity: { best: string; average: string; worst: string }
  spaceComplexity: string
  explanation: string
}

export const searchAlgorithmsInfo: Record<SearchAlgorithmName, SearchAlgorithmInfo> = {
  linear: {
    name: "Busca Linear",
    pseudocode: [
      "FUNÇÃO buscaLinear(lista, alvo):",
      "  PARA i DE 0 ATÉ lista.tamanho - 1:",
      "    SE corresponde(lista[i], alvo):",
      "      RETORNE i",
      "  RETORNE -1",
    ],
    timeComplexity: { best: "O(1)", average: "O(n)", worst: "O(n)" },
    spaceComplexity: "O(1)",
    explanation:
      "Percorre cada elemento da lista sequencialmente até encontrar o alvo ou esgotar a lista. Funciona em listas ordenadas ou não, e suporta busca parcial por substring em nomes.",
  },
  binary: {
    name: "Busca Binária",
    pseudocode: [
      "FUNÇÃO buscaBinaria(lista, alvo):",
      "  início ← 0",
      "  fim ← lista.tamanho - 1",
      "  ENQUANTO início ≤ fim:",
      "    meio ← (início + fim) DIV 2",
      "    SE lista[meio] = alvo: RETORNE meio",
      "    SENÃO SE lista[meio] < alvo: início ← meio + 1",
      "    SENÃO: fim ← meio - 1",
      "  RETORNE -1",
    ],
    timeComplexity: { best: "O(1)", average: "O(log n)", worst: "O(log n)" },
    spaceComplexity: "O(1)",
    explanation:
      "Divide repetidamente o intervalo de busca ao meio, descartando metade dos elementos a cada passo. Exige que a lista esteja ordenada pelo mesmo critério usado na comparação.",
  },
}

function normalizeName(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, "-")
}

function matches(
  pokemon: PokemonData,
  target: string,
  mode: SearchMode
): boolean {
  const normalizedTarget = normalizeName(target)
  if (!normalizedTarget) return false

  const pokemonName = normalizeName(pokemon.name)

  switch (mode) {
    case "exact-value": {
      const num = Number(target.trim())
      return !Number.isNaN(num) && pokemon.sortValue === num
    }
    case "exact-name":
      return pokemonName === normalizedTarget
    case "partial-name":
      return pokemonName.includes(normalizedTarget)
    default:
      return false
  }
}

function compareValue(pokemon: PokemonData, target: string): number {
  const num = Number(target)
  if (Number.isNaN(num)) return 0
  return pokemon.sortValue - num
}

function pushStep(
  steps: SearchStep[],
  indices: number[],
  partial: Omit<SearchStep, "indices" | "comparisons"> & { comparisons: number }
) {
  steps.push({ indices, ...partial })
}

export function linearSearch(
  data: PokemonData[],
  target: string,
  mode: SearchMode
): SearchResult {
  const indices = data.map((_, i) => i)
  const steps: SearchStep[] = []
  const foundIndices: number[] = []
  let comparisons = 0

  pushStep(steps, indices, {
    currentIndex: null,
    rangeStart: null,
    rangeMid: null,
    rangeEnd: null,
    discarded: [],
    found: [],
    currentLine: 0,
    description: `Iniciando busca linear por "${target}" (${modeLabel(mode)})`,
    comparisons,
  })

  for (let i = 0; i < data.length; i++) {
    comparisons++
    const isMatch = matches(data[i], target, mode)

    pushStep(steps, indices, {
      currentIndex: i,
      rangeStart: null,
      rangeMid: null,
      rangeEnd: null,
      discarded: [],
      found: [...foundIndices],
      currentLine: 2,
      description: `Verificando índice ${i}: ${data[i].name} (valor ${data[i].sortValue})${
        isMatch ? " — correspondência encontrada!" : ""
      }`,
      comparisons,
    })

    if (isMatch) {
      foundIndices.push(i)
      pushStep(steps, indices, {
        currentIndex: i,
        rangeStart: null,
        rangeMid: null,
        rangeEnd: null,
        discarded: [],
        found: [...foundIndices],
        currentLine: 3,
        description:
          mode === "partial-name"
            ? `Match parcial em "${data[i].name}" — continuando busca...`
            : `Elemento encontrado no índice ${i}!`,
        comparisons,
      })

      if (mode !== "partial-name") break
    }
  }

  if (foundIndices.length === 0) {
    pushStep(steps, indices, {
      currentIndex: null,
      rangeStart: null,
      rangeMid: null,
      rangeEnd: null,
      discarded: [],
      found: [],
      currentLine: 4,
      description: "Busca concluída: nenhum elemento encontrado.",
      comparisons,
    })
  } else {
    pushStep(steps, indices, {
      currentIndex: foundIndices[foundIndices.length - 1],
      rangeStart: null,
      rangeMid: null,
      rangeEnd: null,
      discarded: [],
      found: [...foundIndices],
      currentLine: 4,
      description:
        mode === "partial-name"
          ? `Busca concluída: ${foundIndices.length} correspondência(s) encontrada(s).`
          : `Busca concluída: encontrado no índice ${foundIndices[0]}.`,
      comparisons,
    })
  }

  return { steps, comparisons, foundIndices }
}

export function binarySearch(
  data: PokemonData[],
  target: string,
  mode: SearchMode
): SearchResult {
  if (mode !== "exact-value") {
    return {
      steps: [],
      comparisons: 0,
      foundIndices: [],
    }
  }

  const indices = data.map((_, i) => i)
  const steps: SearchStep[] = []
  const num = Number(target)
  let comparisons = 0
  let low = 0
  let high = data.length - 1
  const discarded: number[] = []
  let foundIndices: number[] = []

  pushStep(steps, indices, {
    currentIndex: null,
    rangeStart: low,
    rangeMid: null,
    rangeEnd: high,
    discarded: [...discarded],
    found: [],
    currentLine: 0,
    description: `Iniciando busca binária pelo valor ${target}`,
    comparisons,
  })

  while (low <= high) {
    const mid = Math.floor((low + high) / 2)
    comparisons++

    pushStep(steps, indices, {
      currentIndex: mid,
      rangeStart: low,
      rangeMid: mid,
      rangeEnd: high,
      discarded: [...discarded],
      found: [...foundIndices],
      currentLine: 3,
      description: `Intervalo [${low}, ${high}] — pivô no índice ${mid} (valor ${data[mid].sortValue})`,
      comparisons,
    })

    const cmp = compareValue(data[mid], target)

    if (cmp === 0) {
      foundIndices = [mid]
      pushStep(steps, indices, {
        currentIndex: mid,
        rangeStart: low,
        rangeMid: mid,
        rangeEnd: high,
        discarded: [...discarded],
        found: [...foundIndices],
        currentLine: 4,
        description: `Valor encontrado no índice ${mid}!`,
        comparisons,
      })
      break
    }

    if (cmp < 0) {
      for (let i = low; i <= mid; i++) discarded.push(i)
      pushStep(steps, indices, {
        currentIndex: mid,
        rangeStart: low,
        rangeMid: mid,
        rangeEnd: high,
        discarded: [...discarded],
        found: [],
        currentLine: 5,
        description: `Valor ${data[mid].sortValue} < ${num} — descartando metade esquerda [${low}, ${mid}]`,
        comparisons,
      })
      low = mid + 1
    } else {
      for (let i = mid; i <= high; i++) discarded.push(i)
      pushStep(steps, indices, {
        currentIndex: mid,
        rangeStart: low,
        rangeMid: mid,
        rangeEnd: high,
        discarded: [...discarded],
        found: [],
        currentLine: 6,
        description: `Valor ${data[mid].sortValue} > ${num} — descartando metade direita [${mid}, ${high}]`,
        comparisons,
      })
      high = mid - 1
    }

    pushStep(steps, indices, {
      currentIndex: null,
      rangeStart: low,
      rangeMid: null,
      rangeEnd: high,
      discarded: [...discarded],
      found: [...foundIndices],
      currentLine: 2,
      description: `Novo intervalo ativo: [${low}, ${high}]`,
      comparisons,
    })
  }

  if (foundIndices.length === 0) {
    pushStep(steps, indices, {
      currentIndex: null,
      rangeStart: low,
      rangeMid: null,
      rangeEnd: high,
      discarded: [...discarded],
      found: [],
      currentLine: 7,
      description: "Busca concluída: valor não encontrado na lista ordenada.",
      comparisons,
    })
  }

  return { steps, comparisons, foundIndices }
}

export function runSearchAlgorithm(
  name: SearchAlgorithmName,
  data: PokemonData[],
  target: string,
  mode: SearchMode
): SearchResult {
  switch (name) {
    case "linear":
      return linearSearch(data, target, mode)
    case "binary":
      return binarySearch(data, target, mode)
    default:
      return linearSearch(data, target, mode)
  }
}

function modeLabel(mode: SearchMode): string {
  switch (mode) {
    case "exact-value":
      return "valor exato"
    case "exact-name":
      return "nome exato"
    case "partial-name":
      return "nome parcial"
  }
}

/** Executa busca sem gerar passos — usado no gráfico comparativo */
export function countSearchComparisons(
  name: SearchAlgorithmName,
  data: PokemonData[],
  target: string,
  mode: SearchMode
): number {
  return runSearchAlgorithm(name, data, target, mode).comparisons
}
