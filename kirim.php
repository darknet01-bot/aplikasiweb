<?php

date_default_timezone_set("Asia/Jakarta");

// === AMBIL DATA ===
$data = json_decode(file_get_contents("data.json"), true);
$last = end($data);

$kilo = $last['kilo'] ?? '-';
$tanggal = $last['tanggal'] ?? date("Y-m-d");

// === PESAN ===
$message = "🐔 LAPORAN AYAM PETELUR\n";
$message .= "Website: LAPORAN AYAM PETELUR\n";
$message .= "$tanggal\n";
$message .= "Berat: $kilo kg\n\n";
$message .= "Link Web: https://sumedang-farm.great-site.net";

// === TOKEN ===
$token = "RjStXKKK1tDCCfayBhwBmdKKafhPd5gNv3TQcuSgWhYr8S";

// === FUNCTION KIRIM WA ===
function kirimWA($message, $token){
  $curl = curl_init();

  curl_setopt_array($curl, array(
    CURLOPT_URL => "https://api.fonnte.com/send",
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POST => true,
    CURLOPT_POSTFIELDS => [
      'target' => '6283195664588',
      'message' => $message,
    ],
    CURLOPT_HTTPHEADER => [
      "Authorization: $token"
    ],
  ));

  $response = curl_exec($curl);
  $error = curl_error($curl);
  curl_close($curl);

  return [$response, $error];
}

// === AUTO RETRY ===
$maxRetry = 3;
$attempt = 0;
$success = false;

while($attempt < $maxRetry && !$success){
  list($response, $error) = kirimWA($message, $token);

  if(!$error){
    $success = true;
  } else {
    $attempt++;
    sleep(1);
  }
}

// === STATUS ===
$status = $success ? "✅ BERHASIL" : "❌ GAGAL";

// === LOG ===
$logFile = "log.json";
$logData = file_exists($logFile) ? json_decode(file_get_contents($logFile), true) : [];

$logData[] = [
  "tanggal" => date("Y-m-d H:i:s"),
  "kilo" => $kilo,
  "status" => $status
];

file_put_contents($logFile, json_encode($logData, JSON_PRETTY_PRINT));

// === STAT ===
$total = count($logData);
$berhasil = count(array_filter($logData, fn($d)=>$d['status']=="✅ BERHASIL"));
$gagal = $total - $berhasil;

?>

<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>CYBER WA SYSTEM</title>

<style>
*{box-sizing:border-box;}

body{
  margin:0;
  font-family:Arial;
  background:#050510;
  display:flex;
  justify-content:center;
  align-items:center;
  min-height:100vh;
  color:#00fff7;
  padding:15px;
}

/* CARD */
.box{
  width:100%;
  max-width:360px;
  padding:20px;
  border-radius:18px;
  background:rgba(0,0,0,0.92);
  border:1px solid #00fff7;
  box-shadow:0 0 25px rgba(0,255,247,0.5);
  text-align:center;
  animation:fade 0.7s ease;
}

/* TITLE */
h1{
  font-size:18px;
  margin-bottom:10px;
  background:linear-gradient(90deg,#00fff7,#ff00ff);
  -webkit-background-clip:text;
  -webkit-text-fill-color:transparent;
}

/* DATA */
.data{
  margin-top:10px;
  font-size:14px;
  line-height:1.6;
}

/* STATUS */
.status{
  margin-top:15px;
  padding:10px;
  border-radius:10px;
  font-weight:bold;
  background:rgba(0,255,247,0.08);
  box-shadow:0 0 15px #00fff7;
  font-size:14px;
}

/* STAT */
.stat{
  margin-top:15px;
  font-size:13px;
  text-align:left;
  line-height:1.6;
}

/* FOOTER */
.footer{
  margin-top:15px;
  font-size:11px;
  opacity:0.6;
}

/* ANIMASI */
@keyframes fade{
  from{opacity:0; transform:translateY(20px)}
  to{opacity:1; transform:translateY(0)}
}

/* RESPONSIVE EXTRA */
@media (max-width:400px){
  h1{font-size:16px;}
  .box{padding:18px;}
}

@media (min-width:768px){
  .box{
    max-width:420px;
    padding:25px;
  }
  h1{font-size:20px;}
}
</style>
</head>

<body>

<div class="box">
  <h1>🤖 CYBER WA SYSTEM</h1>

  <div class="data">
    📅 <b><?php echo $tanggal; ?></b><br>
    ⚖️ <b><?php echo $kilo; ?> kg</b>
  </div>

  <div class="status">
    <?php echo $status; ?>
  </div>

  <div class="stat">
    📊 Total Kirim: <?php echo $total; ?><br>
    ✅ Berhasil: <?php echo $berhasil; ?><br>
    ❌ Gagal: <?php echo $gagal; ?><br>
    🔁 Retry: <?php echo $attempt; ?>x
  </div>

  <div class="footer">
    SYSTEM ONLINE • AUTO RETRY ACTIVE
  </div>
</div>

</body>
</html>