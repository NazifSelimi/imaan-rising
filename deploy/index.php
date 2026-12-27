<?php

// The only PHP file on the public side. Laravel itself lives beside public_html, out of reach of a browser.
use Illuminate\Foundation\Application;
use Illuminate\Http\Request;

define('LARAVEL_START', microtime(true));

$laravel = dirname(__DIR__).'/laravel';
if (file_exists($maintenance = $laravel.'/storage/framework/maintenance.php')) {
    require $maintenance;
}
require $laravel.'/vendor/autoload.php';

/** @var Application $app */
$app = require_once $laravel.'/bootstrap/app.php';
$app->handleRequest(Request::capture());
