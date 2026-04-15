<?php
$data = json_decode(file_get_contents("php://input"), true);

$file="data.json";
$list=json_decode(file_get_contents($file), true);

array_splice($list,$data['index'],1);

file_put_contents($file, json_encode($list, JSON_PRETTY_PRINT));
?>