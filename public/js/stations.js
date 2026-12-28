// GITHUGS SEARCH STATIONS
// Made by githugs
//
// Add, swap, or take out any of these. The player makes its list from here
//
// name    What shows in the player
// by      Who runs it
// site    Where their name goes
// stream  A plain audio address. Its site also has to go in MUSIC in src/worker.js

const STATIONS = {
  "Lo-fi": [
    {
      name: "Code Radio",
      by: "freeCodeCamp",
      site: "https://coderadio.freecodecamp.org",
      stream:
        "https://coderadio-admin-v2.freecodecamp.org/listen/coderadio/radio.mp3",
    },
    {
      name: "Lo-fi beats",
      by: "laut.fm (has ads)",
      site: "https://laut.fm/lofi",
      stream: "https://stream.laut.fm/lofi",
    },
    {
      name: "Chill game music",
      by: "Rainwave",
      site: "https://rainwave.cc/chill",
      stream: "https://relay.rainwave.cc/chill.mp3",
    },
  ],
  Synthwave: [
    {
      name: "Chillsynth",
      by: "Nightride FM",
      site: "https://nightride.fm",
      stream: "https://stream.nightride.fm/chillsynth.mp3",
    },
    {
      name: "Nightride",
      by: "Nightride FM",
      site: "https://nightride.fm",
      stream: "https://stream.nightride.fm/nightride.mp3",
    },
    {
      name: "Datawave",
      by: "Nightride FM",
      site: "https://nightride.fm",
      stream: "https://stream.nightride.fm/datawave.mp3",
    },
  ],
};
