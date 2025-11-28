// alert("This playlist make by Fahad");
console.log("Lets write javasctipt");
let songs;
let currentSong = new Audio();

function secondsToMinutesSeconds(seconds) {
  if (isNaN(seconds) || seconds < 0) {
    return "00:00";
  }
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  const formattedMinutes = String(minutes).padStart(2, "0");
  const formattedSeconds = String(remainingSeconds).padStart(2, "0");

  return `${formattedMinutes}:${formattedSeconds}`;
}

async function getsongs() {
  let a = await fetch(`http://127.0.0.1:3000/songs/`);
  let response = await a.text();
  let div = document.createElement("div");
  div.innerHTML = response;
  let as = div.getElementsByTagName("a");
  let songs = [];
  for (let index = 0; index < as.length; index++) {
    const element = as[index];
    if (element.href.endsWith(".mp3")) {
      // songs.push(element.href.substring(element.href.lastIndexOf("/") + 9));
      songs.push(element.href.substring(element.href.lastIndexOf("/") + 9));
    }
  }
  return songs;
}

const playMusic = (track, pause = false) => {
  // let audio = new Audio(`/songs/`+ track)
  currentSong.src = `/songs/` + track;
  if (!pause) {
    currentSong.play();
    play.src = "pause.svg";
  }
  document.querySelector(".songinfo").innerHTML = decodeURI(track);
  document.querySelector(".songtime").innerHTML = "00:00/00:00";
};

async function main() {
  //  Get the list of  all songs
  songs = await getsongs("songs");
  playMusic(songs[0], true);

  // show all the songs in the playlist
  let songUL = document
    .querySelector(".songlist")
    .getElementsByTagName("ul")[0];
  for (const song of songs) {
    songUL.innerHTML =
      songUL.innerHTML +
      `<li><img class="invert" src="music.svg" alt="">
                            <div class="info">
                                <div >${song.replaceAll("%5C", " ")}</div>
                                <div>Fahad</div>
                            </div>
                            <div class="playnow">
                                <span>Play Now</span>
                                <img class="invert" src="playlist.svg" alt="">
                            </div></li>`;
  }
  //Attach an event listener to each song
  Array.from(
    document.querySelector(".songlist").getElementsByTagName("li")
  ).forEach((e) => {
    e.addEventListener("click", () => {
      console.log(e.querySelector(".info").firstElementChild.innerHTML);
      playMusic(e.querySelector(".info").firstElementChild.innerHTML.trim());
    });
  });

  //Attach event listener to play button
  play.addEventListener("click", () => {
    if (currentSong.paused) {
      currentSong.play();
      play.src = "pause.svg";
    } else {
      currentSong.pause();
      play.src = "playlist.svg";
    }
  });

  //Listen to the timeupdate event
  currentSong.addEventListener("timeupdate", () => {
    console.log(currentSong.currentTime, currentSong.duration);
    document.querySelector(".songtime").innerHTML = `${secondsToMinutesSeconds(
      currentSong.currentTime
    )} / ${secondsToMinutesSeconds(currentSong.duration)}`;
    document.querySelector(".circle").style.left =
      (currentSong.currentTime / currentSong.duration) * 100 + "%";
  });

  //Add an event listener to the seekbar
  document.querySelector(".seekbar").addEventListener("click", (e) => {
    let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
    document.querySelector(".circle").style.left = percent + "%";
    currentSong.currentTime = (currentSong.duration * percent) / 100;
  });

  //Add an event listner for hamburger menu
  document.querySelector(".hamburger").addEventListener("click", () => {
    document.querySelector(".left").style.left = "0";
  });

  //Add an event listner for close button
  document.querySelector(".close").addEventListener("click", () => {
    document.querySelector(".left").style.left = "-120%";
  });

  //Attach an event listener to play next and previous
  previous.addEventListener("click", () => {
    console.log("Previous Clicked");
    console.log(currentSong);
    let index = songs.indexOf(currentSong.src.split("/").slice(-1)[0]);
    if (index - 1 >= 0) {
      playMusic(songs[index - 1]);
    }
  });
  next.addEventListener("click", () => {
    console.log("Next Clicked");
    console.log(currentSong);
    let index = songs.indexOf(currentSong.src.split("/").slice(-1)[0]);
    if (index + 1 < songs.length) {
      playMusic(songs[index + 1]);
    }
  });

  //Add an event to volume
  //   document.querySelector(".range").getElementsByTagName("input")[0].addEventListener("change",(e)=>{
  //     console.log(e,e.target,e.target.value)
  //     currentSong.volume=parseInt(e.target.value)/100
  // })

  const volumeBtn = document.querySelector(".volume img");
  const volumeRange = document.querySelector(".range");

  let lastVolume = 100;
  let lastIcon = "volume-high.svg"; // store only high/low

  // RANGE CHANGE
  volumeRange.addEventListener("input", (e) => {
    const volume = parseInt(e.target.value);
    currentSong.volume = volume / 100;

    if (volume === 0) {
      volumeBtn.src = "volume-off.svg";
    } else if (volume < 50) {
      volumeBtn.src = "volume-low.svg";
      lastIcon = "volume-low.svg"; // update last usable icon
    } else {
      volumeBtn.src = "volume-high.svg";
      lastIcon = "volume-high.svg"; // update last usable icon
    }

    if (volume > 0) lastVolume = volume;
  });

  // CLICK MUTE / UNMUTE
  volumeBtn.addEventListener("click", () => {
    if (currentSong.volume > 0) {
      // MUTE
      lastVolume = volumeRange.value;

      volumeRange.value = 0;
      currentSong.volume = 0;
      volumeBtn.src = "volume-off.svg";

      // ❗ IMPORTANT FIX:
      // Don't change lastIcon here.
      // So lastIcon ALWAYS stays volume-high.svg or volume-low.svg
    } else {
      // UNMUTE
      volumeRange.value = lastVolume;
      currentSong.volume = lastVolume / 100;

      // restore icon correctly forever
      volumeBtn.src = lastIcon;
    }
  });
}
main();
