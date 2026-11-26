<?php

$password = "1234";
$hash = password_hash($password, PASSWORD_DEFAULT);

echo "Generated hash: " . $hash . "<br>";

if (password_verify($password, $hash)) {
    echo "Password verification successful!";
}

?>