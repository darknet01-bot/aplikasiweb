<?php
$data = json_decode(file_get_contents("php://input"), true);

$file="data.json";
$list=json_decode(file_get_contents($file), true);

$list[$data['index']]['kilo']=$data['kilo'];

file_put_contents($file, json_encode($list, JSON_PRETTY_PRINT));
?>