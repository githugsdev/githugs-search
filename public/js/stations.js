/*
  GITHUGS SEARCH STATIONS
  made by githugs

  add, swap, or take out any of these. the player makes its list from here

  name    what shows in the player
  by      who runs it
  site    where their name goes
  stream  a plain audio address. its site also has to go in MUSIC in src/worker.js
  tube    a youtube video id if its on youtube. the video has to stay on the screen, thats their rule
*/

const STATIONS = {
  "Lo-fi": [
    { name: "Code Radio", by: "freeCodeCamp", site: "https://coderadio.freecodecamp.org", stream: "https://coderadio-admin-v2.freecodecamp.org/listen/coderadio/radio.mp3" },
    { name: "Lo-fi beats", by: "laut.fm (has ads)", site: "https://laut.fm/lofi", stream: "https://stream.laut.fm/lofi" },
    { name: "Nintendo lo-fi", by: "Studio Lo-Fi", site: "https://www.youtube.com/@studio_lofibeats", tube: "YqU0N7N9JSs" },
    { name: "Chill game music", by: "Rainwave", site: "https://rainwave.cc/chill", stream: "https://relay.rainwave.cc/chill.mp3" },
  ],
  Synthwave: [
    { name: "Chillsynth", by: "Nightride FM", site: "https://nightride.fm", stream: "https://stream.nightride.fm/chillsynth.mp3" },
    { name: "Nightride", by: "Nightride FM", site: "https://nightride.fm", stream: "https://stream.nightride.fm/nightride.mp3" },
    { name: "Datawave", by: "Nightride FM", site: "https://nightride.fm", stream: "https://stream.nightride.fm/datawave.mp3" },
  ],
};
