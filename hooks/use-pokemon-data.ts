"use client"

import { useState, useCallback } from "react"
import type { Pokemon, PokemonData, SortField } from "@/lib/types"

interface UsePokemonDataReturn {
  pokemonData: PokemonData[]
  originalData: PokemonData[]
  isLoading: boolean
  error: string | null
  fetchPokemon: (count: number, sortField: SortField) => Promise<void>
  sortField: SortField
  setSortField: (field: SortField) => void
  count: number
}

const sortFieldLabels: Record<SortField, string> = {
  id: "ID",
  weight: "Peso",
  height: "Altura",
  baseExperience: "Experiência Base",
}

export function usePokemonData(): UsePokemonDataReturn {
  const [pokemonData, setPokemonData] = useState<PokemonData[]>([])
  const [originalData, setOriginalData] = useState<PokemonData[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sortField, setSortFieldState] = useState<SortField>("id")
  const [count, setCount] = useState(10)

  const fetchPokemon = useCallback(async (pokemonCount: number, field: SortField) => {
    // Limpa os dados anteriores imediatamente
    setPokemonData([])
    setOriginalData([])
    setIsLoading(true)
    setError(null)
    setCount(pokemonCount)
    setSortFieldState(field)

    try {
      // Gerar IDs aleatórios para maior variedade
      const maxId = 898 // Total de Pokémon na API
      const randomIds = new Set<number>()
      while (randomIds.size < pokemonCount) {
        randomIds.add(Math.floor(Math.random() * maxId) + 1)
      }

      const ids = Array.from(randomIds)
      const batchSize = 50
      const allPokemon: Pokemon[] = []

      for (let i = 0; i < ids.length; i += batchSize) {
        const batch = ids.slice(i, i + batchSize)
        const responses = await Promise.all(
          batch.map((id) =>
            fetch(`https://pokeapi.co/api/v2/pokemon/${id}`).then((res) => {
              if (!res.ok) throw new Error(`Falha ao buscar Pokémon ${id}`)
              return res.json()
            })
          )
        )
        allPokemon.push(...responses)
      }

      const formattedData: PokemonData[] = allPokemon.map((pokemon) => ({
        id: pokemon.id,
        name: pokemon.name,
        height: pokemon.height,
        weight: pokemon.weight,
        baseExperience: pokemon.base_experience || 0,
        sprite: pokemon.sprites.front_default || "",
        sortValue: pokemon[field === "baseExperience" ? "base_experience" : field] || 0,
      }))

      // Embaralhar os dados para não começarem ordenados
      const shuffled = formattedData.sort(() => Math.random() - 0.5)

      setPokemonData(shuffled)
      setOriginalData([...shuffled])
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao buscar dados dos Pokémon")
    } finally {
      setIsLoading(false)
    }
  }, [])

  const setSortField = useCallback(
    (field: SortField) => {
      setSortFieldState(field)
      if (originalData.length > 0) {
        const updatedData = originalData.map((p) => ({
          ...p,
          sortValue: p[field],
        }))
        setPokemonData(updatedData)
        setOriginalData(updatedData)
      }
    },
    [originalData]
  )

  return {
    pokemonData,
    originalData,
    isLoading,
    error,
    fetchPokemon,
    sortField,
    setSortField,
    count,
  }
}

export { sortFieldLabels }
