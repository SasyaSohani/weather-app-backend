const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;


app.get("/", (req, res) => {
  res.send("Backend is running");
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
const apiKey = process.env.WEATHER_API_KEY;

const axios = require("axios");

app.get("/api/weather", async (req, res) => {
  try {
    const city = req.query.city;

    if (!city) {
      return res.status(400).json({
        error: "City name is required",
      });
    }

    const apiKey = process.env.WEATHER_API_KEY;

    const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;

    const response = await axios.get(weatherUrl);

    const data = response.data;

    const cleanWeatherData = {
      city: data.name,
      temperature: data.main.temp,
      condition: data.weather[0].description,
      icon: data.weather[0].icon,
      humidity: data.main.humidity,
      windSpeed: data.wind.speed,
    };

    res.status(200).json(cleanWeatherData);
  } catch (error) {
    if (error.response && error.response.status === 404) {
      res.status(404).json({
        error: "City not found",
      });
    } else {
      res.status(500).json({
        error: "Failed to fetch weather data",
      });
    }
  }
});
app.get("/api/forecast", async (req, res) => {
  try {
    const city = req.query.city;
    if (!city) {
      return res.status(400).json({ error: "City is required" });
    }

    const apiKey = process.env.WEATHER_API_KEY;
    const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;

    const response = await axios.get(url);

    const dailyForecast = response.data.list.filter(item =>
      item.dt_txt.includes("12:00:00")
    );

    const cleanedForecast = dailyForecast.map(item => ({
      date: item.dt_txt.split(" ")[0],
      temp: item.main.temp,
      condition: item.weather[0].description,
      icon: item.weather[0].icon,
    }));

    res.json(cleanedForecast);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch forecast" });
  }
});

