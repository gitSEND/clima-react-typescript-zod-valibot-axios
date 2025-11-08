import axios from 'axios';
import { z } from 'zod';
// import { type InferOutput, number, object, parse, string } from 'valibot';
import type { SearchType } from '../types';
import { useMemo, useState } from 'react';

// Type Guard or Assertion
// function isWeatherResponse(weather: unknown): weather is Weather {
//   return (
//     Boolean(weather) &&
//     typeof weather === 'object' &&
//     typeof (weather as Weather).name === 'string' &&
//     typeof (weather as Weather).main.temp === 'number' &&
//     typeof (weather as Weather).main.temp_max === 'number' &&
//     typeof (weather as Weather).main.temp_min === 'number'
//   )
// }


// Zod
const Weather = z.object({
  name: z.string(),
  main: z.object({
    temp: z.number(),
    temp_max: z.number(),
    temp_min: z.number()
  })
})
export type Weather = z.infer<typeof Weather>


// Valibot
// const WeatherSchema = object({
//   name: string(),
//   main: object({
//     temp: number(),
//     temp_max: number(),
//     temp_min: number()
//   })
// })
// type Weather = InferOutput<typeof WeatherSchema>

const initialState: Weather = {
  name: '',
  main: {
    temp: 0,
    temp_max: 0,
    temp_min: 0
  }
}
export default function useWeather() {

  const [weather, setWeather] = useState<Weather>(initialState)
  const [loading, setLoading] = useState(false)
  const [notFound, setNotFound] = useState(false)

  const fetchWeather = async (search: SearchType) => {
    try {
      setLoading(true)
      setWeather(initialState)
      setNotFound(false)

      const appId = import.meta.env.VITE_API_KEY
      const geoUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${search.city},${search.country}&appid=${appId}`

      const { data } = await axios(geoUrl)

      if (!data[0]) {
        console.log('Clima no encontrado');
        setNotFound(true)
        return
      }

      const lat = data[0].lat
      const lon = data[0].lon

      const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${appId}`

      // Castear el type
      // const { data: weatherResult } = await axios(weatherUrl)
      // console.log(weatherResult.temp)
      // console.log(weatherResult.name)


      // Type Guards
      // const { data: weatherResult } = await axios(weatherUrl)
      // const result = isWeatherResponse(weatherResult)
      // if (result) {
      //   console.log(weatherResult.name)
      // }


      // ZOD
      const { data: weatherResult } = await axios(weatherUrl)
      const result = Weather.safeParse(weatherResult)
      if (result.success) {
        setWeather(result.data)
      }


      // Valibot
      // const { data: weatherResult } = await axios(weatherUrl)
      // const result = parse(WeatherSchema, weatherResult)
      // console.log(result);


    } catch (error) {
      console.log(error)
    }
    finally {
      setLoading(false)
    }
  }

  const hasWeatherData = useMemo(() => weather.name, [weather])

  return { weather, fetchWeather, hasWeatherData, loading, notFound }
}
