const chave = 'SUA_CHAVE_OPENWEATHERMAP';
const input = document.querySelector(".input-cidade");
const botao = document.querySelector("#buscar");
const cidadeEl = document.querySelector(".cidade");
const tempEl = document.querySelector(".temp");
const descricaoEl = document.querySelector(".descricao");
const iconeEl = document.querySelector(".icone");
const umidadeEl = document.querySelector(".umidade");
const mensagemEl = document.querySelector(".mensagem");
const loader = document.querySelector(".loader");
const historicoDiv = document.querySelector("#historico");

let historico = JSON.parse(localStorage.getItem("historico")) || [];

function atualizarHistorico(){
  historicoDiv.innerHTML = "";
  historico.slice(-5).reverse().forEach(cidade=>{
    const span = document.createElement("span");
    span.textContent = cidade;
    span.addEventListener("click",()=> buscarCidade(cidade));
    historicoDiv.appendChild(span);
  });
}

function mostrarMensagem(texto, cor="#fff"){
  mensagemEl.textContent = texto;
  mensagemEl.style.color = cor;
}

function mostrarLoader(show=true){ loader.style.display = show ? "block" : "none"; }

function mudarFundoPorClima(icone){
  const fundos = {
    "01d":"url('https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1350&q=80')",
    "01n":"url('https://images.unsplash.com/photo-1504198453319-5ce911bafcde?auto=format&fit=crop&w=1350&q=80')",
    "02d":"url('https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&w=1350&q=80')",
    "02n":"url('https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&w=1350&q=80')",
    "03d":"url('https://images.unsplash.com/photo-1498920557670-1b4d35a25270?auto=format&fit=crop&w=1350&q=80')",
    "03n":"url('https://images.unsplash.com/photo-1498920557670-1b4d35a25270?auto=format&fit=crop&w=1350&q=80')",
    "09d":"url('https://images.unsplash.com/photo-1604023853092-7cf5a6d10e6e?auto=format&fit=crop&w=1350&q=80')",
    "09n":"url('https://images.unsplash.com/photo-1604023853092-7cf5a6d10e6e?auto=format&fit=crop&w=1350&q=80')",
    "10d":"url('https://images.unsplash.com/photo-1604023853092-7cf5a6d10e6e?auto=format&fit=crop&w=1350&q=80')",
    "10n":"url('https://images.unsplash.com/photo-1604023853092-7cf5a6d10e6e?auto=format&fit=crop&w=1350&q=80')",
    "13d":"url('https://images.unsplash.com/photo-1514923990050-5f70d12f6ec7?auto=format&fit=crop&w=1350&q=80')",
    "13n":"url('https://images.unsplash.com/photo-1514923990050-5f70d12f6ec7?auto=format&fit=crop&w=1350&q=80')",
    "50d":"url('https://images.unsplash.com/photo-1509228627150-9ed3b742c1f6?auto=format&fit=crop&w=1350&q=80')",
    "50n":"url('https://images.unsplash.com/photo-1509228627150-9ed3b742c1f6?auto=format&fit=crop&w=1350&q=80')"
  };
  document.body.style.backgroundImage = fundos[icone] || fundos["01d"];
}

function colocarNaTela(dados){
  cidadeEl.textContent = "Tempo em " + (dados.name || "—");
  tempEl.textContent = Math.round(dados.main.temp) + "°C";
  descricaoEl.textContent = dados.weather?.[0]?.description || "—";
  iconeEl.src = `https://openweathermap.org/img/wn/${dados.weather[0].icon}.png`;
  umidadeEl.textContent = "Umidade: " + (dados.main.humidity ?? "—") + "%";
  mudarFundoPorClima(dados.weather[0].icon);

  if(!historico.includes(dados.name)){
    historico.push(dados.name);
    localStorage.setItem("historico", JSON.stringify(historico));
    atualizarHistorico();
  }
}

async function buscarCidade(cidade){
  mostrarMensagem("");
  mostrarLoader(true);
  try{
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(cidade)}&appid=${chave}&units=metric&lang=pt_br`;
    const resposta = await fetch(url);
    const dados = await resposta.json();
    mostrarLoader(false);

    if(!resposta.ok){
      mostrarMensagem(`${dados.cod || resposta.status} — ${dados.message || resposta.statusText}`, "salmon");
      return;
    }
    colocarNaTela(dados);
  }catch(err){
    mostrarLoader(false);
    mostrarMensagem("Erro de rede / CORS — veja console.", "salmon");
    console.error(err);
  }
}

botao.addEventListener("click",()=> {
  const cidade = input.value.trim();
  if(!cidade){ mostrarMensagem("Digite o nome de uma cidade!", "salmon"); return; }
  buscarCidade(cidade);
});

input.addEventListener("keyup",(e)=>{if(e.key==="Enter") botao.click();});

// Geolocalização automática
if(navigator.geolocation){
  navigator.geolocation.getCurrentPosition(async pos=>{
    const { latitude, longitude } = pos.coords;
    mostrarMensagem("Detectando sua localização...");
    mostrarLoader(true);
    try{
      const url = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${chave}&units=metric&lang=pt_br`;
      const resposta = await fetch(url);
      const dados = await resposta.json();
      mostrarLoader(false);
      colocarNaTela(dados);
      mostrarMensagem("");
    }catch(err){
      mostrarLoader(false);
      mostrarMensagem("Não foi possível obter sua localização", "salmon");
    }
  });
}

// Inicializar histórico
atualizarHistorico();
