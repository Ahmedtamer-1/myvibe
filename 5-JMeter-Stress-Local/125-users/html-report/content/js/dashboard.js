/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 79.92725250793504, "KoPercent": 20.072747492064963};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7777262933531034, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 1500, "[setup] Save playlist details"], "isController": false}, {"data": [0.7639830508474577, 500, 1500, "TC5.4 Confirm and save"], "isController": false}, {"data": [0.573265783320343, 500, 1500, "TC1.3 Valid login"], "isController": false}, {"data": [0.6755952380952381, 500, 1500, "TC5.5 Confirmation page"], "isController": false}, {"data": [0.7653743315508021, 500, 1500, "TC4.2 Add song to playlist (API)"], "isController": false}, {"data": [0.7745819397993311, 500, 1500, "TC2.5 Search API (JSON)"], "isController": false}, {"data": [0.7614923384410394, 500, 1500, "TC3.3 Seek inside song (HTTP Range)"], "isController": false}, {"data": [0.6621621621621622, 500, 1500, "TC1.5 Log out-2"], "isController": false}, {"data": [1.0, 500, 1500, "Health check"], "isController": false}, {"data": [0.707843137254902, 500, 1500, "TC1.4 Open home dashboard (authenticated)"], "isController": false}, {"data": [0.7670642809807819, 500, 1500, "TC2.3 Filter by genre"], "isController": false}, {"data": [0.7590847913862718, 500, 1500, "TC4.5 Like / unlike a song (API)"], "isController": false}, {"data": [0.7635402906208718, 500, 1500, "TC2.1 Open library"], "isController": false}, {"data": [0.93, 500, 1500, "[setup] POST login"], "isController": false}, {"data": [0.6309992132179386, 500, 1500, "TC1.5 Log out"], "isController": false}, {"data": [0.7659574468085106, 500, 1500, "TC3.2 Stream full song"], "isController": false}, {"data": [0.6643835616438356, 500, 1500, "TC5.3 Review step-1"], "isController": false}, {"data": [0.952054794520548, 500, 1500, "TC5.3 Review step-0"], "isController": false}, {"data": [0.7610294117647058, 500, 1500, "TC3.4 Stream video (HTTP Range)"], "isController": false}, {"data": [0.9390368852459017, 500, 1500, "TC1.3 Valid login-1"], "isController": false}, {"data": [0.7242302543507363, 500, 1500, "TC4.3 View playlist with the song"], "isController": false}, {"data": [0.957513768686074, 500, 1500, "TC1.5 Log out-1"], "isController": false}, {"data": [0.7548236859614105, 500, 1500, "TC2.4 Search + filter + sort"], "isController": false}, {"data": [0.7637508283631544, 500, 1500, "TC3.1 Open song page"], "isController": false}, {"data": [0.974822974036192, 500, 1500, "TC1.5 Log out-0"], "isController": false}, {"data": [0.6317135549872123, 500, 1500, "[cleanup] Delete the test playlist"], "isController": false}, {"data": [0.7381507381507382, 500, 1500, "TC1.2 Invalid login is rejected"], "isController": false}, {"data": [0.995, 500, 1500, "[setup] POST login-0"], "isController": false}, {"data": [0.99, 500, 1500, "[setup] POST login-1"], "isController": false}, {"data": [0.7644351464435146, 500, 1500, "TC5.1 Open new-playlist form"], "isController": false}, {"data": [0.7181208053691275, 500, 1500, "TC4.4 Remove song from playlist (API)"], "isController": false}, {"data": [1.0, 500, 1500, "[setup] GET login page"], "isController": false}, {"data": [0.9411441144114412, 500, 1500, "[cleanup] Delete the test playlist-1"], "isController": false}, {"data": [1.0, 500, 1500, "[setup] Confirm playlist"], "isController": false}, {"data": [0.9873487348734874, 500, 1500, "[cleanup] Delete the test playlist-0"], "isController": false}, {"data": [0.9696969696969697, 500, 1500, "TC5.5 Confirmation page-0"], "isController": false}, {"data": [0.9767801857585139, 500, 1500, "TC1.1 Open login page"], "isController": false}, {"data": [0.7727272727272727, 500, 1500, "TC5.5 Confirmation page-1"], "isController": false}, {"data": [0.9620901639344263, 500, 1500, "TC1.3 Valid login-0"], "isController": false}, {"data": [0.7592961487383798, 500, 1500, "TC4.1 Open playlists page"], "isController": false}, {"data": [0.7551908908238446, 500, 1500, "TC3.5 Count a play (API)"], "isController": false}, {"data": [0.7169179229480737, 500, 1500, "TC5.2 Submit playlist details"], "isController": false}, {"data": [0.772005294506949, 500, 1500, "TC2.2 Search by artist"], "isController": false}, {"data": [0.7032040472175379, 500, 1500, "TC5.3 Review step"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 43163, 8664, 20.072747492064963, 262.0601672728965, 5, 1561, 343.0, 533.0, 636.0, 870.9900000000016, 239.1659694247893, 7296.381921785045, 70.37141636145019], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["[setup] Save playlist details", 25, 0, 0.0, 72.4, 8, 294, 29.0, 270.80000000000007, 293.7, 294.0, 0.4235349924610771, 0.14310850331204364, 0.1702577581022244], "isController": false}, {"data": ["TC5.4 Confirm and save", 1180, 269, 22.796610169491526, 251.49491525423716, 12, 1088, 238.0, 453.0, 500.0, 753.5700000000002, 6.6161299004216385, 2.3637256398162063, 2.301918441130461], "isController": false}, {"data": ["TC1.3 Valid login", 1283, 358, 27.903351519875294, 451.77162899454424, 87, 1363, 445.0, 757.0, 831.0, 1047.760000000001, 7.149026272532248, 430.01359400683975, 3.930198132295991], "isController": false}, {"data": ["TC5.5 Confirmation page", 1176, 373, 31.717687074829932, 266.2372448979597, 9, 1002, 235.0, 506.29999999999995, 629.2999999999997, 840.8300000000004, 6.610826915509584, 70.72787805139413, 1.5535133632441398], "isController": false}, {"data": ["TC4.2 Add song to playlist (API)", 1496, 341, 22.794117647058822, 251.3629679144384, 11, 1035, 240.0, 461.0, 507.59999999999945, 693.2699999999998, 8.380295102905093, 3.1845858815695127, 3.5354369965380865], "isController": false}, {"data": ["TC2.5 Search API (JSON)", 1495, 320, 21.40468227424749, 245.47558528428104, 8, 1006, 227.0, 465.4000000000001, 515.0, 683.1199999999999, 8.393312298588576, 12.719090846728012, 1.8196438772330703], "isController": false}, {"data": ["TC3.3 Seek inside song (HTTP Range)", 1501, 345, 22.984676882078613, 243.1838774150569, 8, 1014, 222.0, 459.0, 507.0, 666.9200000000001, 8.404349432804398, 417.24207219215776, 1.9533546533275847], "isController": false}, {"data": ["TC1.5 Log out-2", 37, 12, 32.432432432432435, 324.13513513513516, 150, 570, 312.0, 468.4000000000001, 560.1, 570.0, 0.4094686867121878, 25.898397296676663, 0.08197371169531102], "isController": false}, {"data": ["Health check", 1, 0, 0.0, 42.0, 42, 42, 42.0, 42.0, 42.0, 42.0, 23.809523809523807, 10.207403273809524, 3.7899925595238093], "isController": false}, {"data": ["TC1.4 Open home dashboard (authenticated)", 1275, 365, 28.627450980392158, 242.93490196078452, 12, 845, 231.0, 452.0, 494.0, 652.4000000000001, 7.11336755188574, 426.2423058381918, 1.4240628399771256], "isController": false}, {"data": ["TC2.3 Filter by genre", 1509, 337, 22.33267064280981, 248.536779324056, 9, 869, 235.0, 456.0, 509.0, 659.8000000000002, 8.43988053290379, 137.8342479246367, 1.7967714415752205], "isController": false}, {"data": ["TC4.5 Like / unlike a song (API)", 1486, 337, 22.678331090174968, 254.55720053835833, 10, 906, 237.5, 476.0, 532.9499999999996, 683.6499999999994, 8.35206834532374, 3.014017009049011, 3.319620914596448], "isController": false}, {"data": ["TC2.1 Open library", 1514, 340, 22.457067371202115, 253.65587846763543, 10, 1004, 239.0, 462.0, 526.0, 685.5499999999997, 8.442253646785922, 679.6153969974656, 1.7065883836764508], "isController": false}, {"data": ["[setup] POST login", 100, 0, 0.0, 259.2399999999999, 90, 966, 158.0, 566.4000000000001, 765.799999999999, 965.2899999999996, 1.6985138004246285, 115.96241374734608, 1.0151273885350318], "isController": false}, {"data": ["TC1.5 Log out", 1271, 358, 28.16679779701023, 461.72147915027523, 13, 1561, 437.0, 877.8, 1010.3999999999992, 1212.5199999999998, 7.099249858964548, 37.292411262867745, 3.8510380244144935], "isController": false}, {"data": ["TC3.2 Stream full song", 1504, 336, 22.340425531914892, 249.35904255319184, 9, 952, 230.0, 461.0, 518.25, 687.9000000000001, 8.406884254420042, 1863.6273518594082, 1.7322779078931922], "isController": false}, {"data": ["TC5.3 Review step-1", 73, 23, 31.506849315068493, 325.86301369863014, 99, 569, 328.0, 493.6, 536.6, 569.0, 0.7877244475138122, 6.4435400356903925, 0.16308357702434392], "isController": false}, {"data": ["TC5.3 Review step-0", 73, 0, 0.0, 321.7808219178082, 68, 619, 347.0, 499.40000000000026, 559.8, 619.0, 0.7853938265893465, 0.26307625246107996, 0.16490202413741165], "isController": false}, {"data": ["TC3.4 Stream video (HTTP Range)", 1496, 338, 22.593582887700535, 251.76737967914434, 8, 937, 229.0, 470.29999999999995, 526.1499999999999, 714.2699999999998, 8.388753686902104, 959.6130671590947, 1.8923848649163928], "isController": false}, {"data": ["TC1.3 Valid login-1", 976, 51, 5.225409836065574, 191.52766393442616, 16, 730, 173.5, 383.30000000000007, 429.0, 558.9900000000002, 5.440538702520708, 427.2657454140746, 1.0891703457194777], "isController": false}, {"data": ["TC4.3 View playlist with the song", 1494, 399, 26.70682730923695, 247.52811244979875, 9, 1064, 225.5, 467.0, 518.25, 647.0, 8.381862860605246, 64.31328812267873, 1.7598637842091092], "isController": false}, {"data": ["TC1.5 Log out-1", 1271, 14, 1.1014948859166012, 216.47206923682143, 5, 776, 189.0, 452.79999999999995, 530.0, 667.1199999999999, 7.099606756635982, 21.47934010418994, 1.4213079932718518], "isController": false}, {"data": ["TC2.4 Search + filter + sort", 1503, 352, 23.419827012641385, 246.28343313373267, 10, 976, 230.0, 456.0, 508.39999999999986, 682.3200000000006, 8.426682813603795, 136.00507784905136, 1.9338578722625896], "isController": false}, {"data": ["TC3.1 Open song page", 1509, 341, 22.597746852220013, 244.73823724320778, 10, 1040, 225.0, 461.0, 519.5, 641.9000000000001, 8.415546173965904, 147.18392228620942, 1.7176261233973376], "isController": false}, {"data": ["TC1.5 Log out-0", 1271, 0, 0.0, 235.6616837136113, 6, 907, 214.0, 453.79999999999995, 502.1999999999996, 660.1199999999999, 7.099527442941248, 2.742896588693821, 2.388521342570353], "isController": false}, {"data": ["[cleanup] Delete the test playlist", 1173, 309, 26.342710997442456, 399.8277919863598, 20, 1241, 412.0, 669.2000000000003, 787.1999999999998, 990.3399999999999, 6.591220696320605, 304.7883916304702, 3.4449174499477424], "isController": false}, {"data": ["TC1.2 Invalid login is rejected", 1287, 304, 23.62082362082362, 304.62470862470855, 69, 1003, 300.0, 496.0, 556.0, 758.5599999999986, 7.1680794893787665, 18.14654000576454, 2.8700318268020455], "isController": false}, {"data": ["[setup] POST login-0", 100, 0, 0.0, 162.52000000000004, 69, 548, 107.0, 328.9, 389.24999999999983, 546.9299999999995, 1.7118890695882907, 0.7004702345288025, 0.6804090344945648], "isController": false}, {"data": ["[setup] POST login-1", 100, 0, 0.0, 96.44, 11, 591, 43.0, 238.80000000000013, 346.3499999999994, 590.5199999999998, 1.7006802721088434, 115.41444116709184, 0.340468218537415], "isController": false}, {"data": ["TC5.1 Open new-playlist form", 1195, 273, 22.84518828451883, 239.7656903765692, 7, 984, 223.0, 459.4000000000001, 507.20000000000005, 649.3199999999997, 6.677395201215901, 60.64524500138298, 1.3824294752517294], "isController": false}, {"data": ["TC4.4 Remove song from playlist (API)", 1490, 405, 27.181208053691275, 256.14228187919446, 7, 1021, 240.5, 480.0, 527.0, 689.7199999999993, 8.362471026002233, 3.332426288185344, 3.550032718518664], "isController": false}, {"data": ["[setup] GET login page", 100, 0, 0.0, 69.46000000000002, 7, 402, 15.0, 220.40000000000003, 303.09999999999957, 401.4999999999998, 1.720282126268708, 5.424600571993807, 0.26543415620161703], "isController": false}, {"data": ["[cleanup] Delete the test playlist-1", 909, 45, 4.9504950495049505, 185.05610561056105, 8, 867, 170.0, 359.0, 426.5, 563.9, 5.108119043337529, 302.5130964916101, 1.0425750781811949], "isController": false}, {"data": ["[setup] Confirm playlist", 25, 0, 0.0, 77.68, 12, 268, 33.0, 229.20000000000013, 266.8, 268.0, 0.42250426729309964, 0.145235841882003, 0.1522500728819861], "isController": false}, {"data": ["[cleanup] Delete the test playlist-0", 909, 0, 0.0, 201.83938393839384, 10, 871, 191.0, 384.0, 444.5, 582.6999999999999, 5.115909973491819, 1.6986419833859556, 1.9057316465322685], "isController": false}, {"data": ["TC5.5 Confirmation page-0", 99, 0, 0.0, 306.34343434343435, 78, 739, 293.0, 469.0, 513.0, 739.0, 1.0763443432125073, 0.3573799577072779, 0.2386036776457414], "isController": false}, {"data": ["TC1.1 Open login page", 1292, 0, 0.0, 233.3312693498452, 6, 1005, 218.0, 447.0, 497.0, 645.3299999999988, 7.17901416355039, 22.63773118564864, 1.107699451016564], "isController": false}, {"data": ["TC5.5 Confirmation page-1", 99, 21, 21.21212121212121, 277.1515151515151, 84, 549, 241.0, 459.0, 504.0, 549.0, 1.0787604062241207, 59.47838333383275, 0.22017668447347774], "isController": false}, {"data": ["TC1.3 Valid login-0", 976, 0, 0.0, 266.20594262295054, 70, 871, 252.0, 462.30000000000007, 529.3, 677.0, 5.439750306543306, 2.2258353305094194, 2.162088256604615], "isController": false}, {"data": ["TC4.1 Open playlists page", 1506, 346, 22.97476759628154, 243.72642762284164, 9, 856, 220.0, 458.29999999999995, 515.0, 678.7200000000003, 8.419051878354203, 407.79518304869185, 1.718341643140653], "isController": false}, {"data": ["TC3.5 Count a play (API)", 1493, 349, 23.37575351640991, 263.5110515740119, 15, 973, 261.0, 473.60000000000014, 522.3, 718.3599999999997, 8.381377959165343, 2.798772327067416, 3.3312703411916935], "isController": false}, {"data": ["TC5.2 Submit playlist details", 1194, 327, 27.386934673366834, 244.3626465661643, 7, 945, 228.0, 467.0, 514.0, 665.1999999999998, 6.677553577021163, 6.1472787413734284, 2.8809544053537874], "isController": false}, {"data": ["TC2.2 Search by artist", 1511, 330, 21.83984116479153, 244.4381204500331, 10, 913, 226.0, 456.0, 508.7999999999997, 684.2799999999993, 8.440774920117086, 216.85794152417157, 1.7639900711963443], "isController": false}, {"data": ["TC5.3 Review step", 1186, 346, 29.17369308600337, 264.67706576728506, 8, 1050, 236.5, 497.0, 615.2999999999997, 850.6899999999985, 6.643215630041226, 45.60318444445689, 1.4794707447851319], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["Test failed: text expected to contain /data-song-id=&quot;4&quot;/", 10, 0.11542012927054478, 0.023167991103491416], "isController": false}, {"data": ["Test failed: text expected to contain /data-song-id=&quot;2&quot;/", 7, 0.08079409048938135, 0.016217593772443993], "isController": false}, {"data": ["Test failed: text expected to contain /data-song-id=&quot;6&quot;/", 11, 0.12696214219759927, 0.025484790213840557], "isController": false}, {"data": ["Test failed: text expected to contain /data-song-id=&quot;5&quot;/", 7, 0.08079409048938135, 0.016217593772443993], "isController": false}, {"data": ["Non HTTP response code: java.net.BindException/Non HTTP response message: Address already in use: getsockopt", 1, 0.011542012927054479, 0.0023167991103491417], "isController": false}, {"data": ["Test failed: text expected to contain /data-song-id=&quot;1&quot;/", 13, 0.15004616805170823, 0.030118388434538842], "isController": false}, {"data": ["Test failed: text expected to contain /data-song-id=&quot;3&quot;/", 8, 0.09233610341643583, 0.018534392882793134], "isController": false}, {"data": ["Test failed: text expected to contain /data-song-id=&quot;8&quot;/", 10, 0.11542012927054478, 0.023167991103491416], "isController": false}, {"data": ["Test failed: text expected to contain /data-song-id=&quot;7&quot;/", 3, 0.03462603878116344, 0.006950397331047425], "isController": false}, {"data": ["Test failed: text expected to contain /id=&quot;review-summary&quot;/", 50, 0.577100646352724, 0.11583995551745709], "isController": false}, {"data": ["Test failed: text expected to contain /Playlist saved!/", 78, 0.9002770083102493, 0.18071033060723304], "isController": false}, {"data": ["Test failed: text expected to contain /Recently added/", 307, 3.5433979686057246, 0.7112573268771865], "isController": false}, {"data": ["Assertion failed", 64, 0.7386888273314867, 0.14827514306234507], "isController": false}, {"data": ["422", 59, 0.6809787626962143, 0.13669114751059935], "isController": false}, {"data": ["500/Internal Server Error", 7704, 88.9196675900277, 17.84862034612979], "isController": false}, {"data": ["Test failed: text expected to contain /You have been logged out./", 332, 3.8319482917820866, 0.769177304635915], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 43163, 8664, "500/Internal Server Error", 7704, "Test failed: text expected to contain /You have been logged out./", 332, "Test failed: text expected to contain /Recently added/", 307, "Test failed: text expected to contain /Playlist saved!/", 78, "Assertion failed", 64], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": ["TC5.4 Confirm and save", 1180, 269, "500/Internal Server Error", 269, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["TC1.3 Valid login", 1283, 358, "500/Internal Server Error", 358, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["TC5.5 Confirmation page", 1176, 373, "500/Internal Server Error", 295, "Test failed: text expected to contain /Playlist saved!/", 78, "", "", "", "", "", ""], "isController": false}, {"data": ["TC4.2 Add song to playlist (API)", 1496, 341, "500/Internal Server Error", 341, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["TC2.5 Search API (JSON)", 1495, 320, "500/Internal Server Error", 320, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["TC3.3 Seek inside song (HTTP Range)", 1501, 345, "500/Internal Server Error", 345, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["TC1.5 Log out-2", 37, 12, "500/Internal Server Error", 12, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["TC1.4 Open home dashboard (authenticated)", 1275, 365, "Test failed: text expected to contain /Recently added/", 307, "500/Internal Server Error", 58, "", "", "", "", "", ""], "isController": false}, {"data": ["TC2.3 Filter by genre", 1509, 337, "500/Internal Server Error", 337, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["TC4.5 Like / unlike a song (API)", 1486, 337, "500/Internal Server Error", 337, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["TC2.1 Open library", 1514, 340, "500/Internal Server Error", 340, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["TC1.5 Log out", 1271, 358, "Test failed: text expected to contain /You have been logged out./", 332, "500/Internal Server Error", 26, "", "", "", "", "", ""], "isController": false}, {"data": ["TC3.2 Stream full song", 1504, 336, "500/Internal Server Error", 336, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["TC5.3 Review step-1", 73, 23, "500/Internal Server Error", 23, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["TC3.4 Stream video (HTTP Range)", 1496, 338, "500/Internal Server Error", 338, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["TC1.3 Valid login-1", 976, 51, "500/Internal Server Error", 51, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["TC4.3 View playlist with the song", 1494, 399, "500/Internal Server Error", 330, "Test failed: text expected to contain /data-song-id=&quot;1&quot;/", 13, "Test failed: text expected to contain /data-song-id=&quot;6&quot;/", 11, "Test failed: text expected to contain /data-song-id=&quot;4&quot;/", 10, "Test failed: text expected to contain /data-song-id=&quot;8&quot;/", 10], "isController": false}, {"data": ["TC1.5 Log out-1", 1271, 14, "500/Internal Server Error", 14, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["TC2.4 Search + filter + sort", 1503, 352, "500/Internal Server Error", 352, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["TC3.1 Open song page", 1509, 341, "500/Internal Server Error", 341, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["[cleanup] Delete the test playlist", 1173, 309, "500/Internal Server Error", 309, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["TC1.2 Invalid login is rejected", 1287, 304, "500/Internal Server Error", 304, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["TC5.1 Open new-playlist form", 1195, 273, "500/Internal Server Error", 273, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["TC4.4 Remove song from playlist (API)", 1490, 405, "500/Internal Server Error", 340, "Assertion failed", 64, "Non HTTP response code: java.net.BindException/Non HTTP response message: Address already in use: getsockopt", 1, "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["[cleanup] Delete the test playlist-1", 909, 45, "500/Internal Server Error", 45, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["TC5.5 Confirmation page-1", 99, 21, "500/Internal Server Error", 21, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["TC4.1 Open playlists page", 1506, 346, "500/Internal Server Error", 346, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["TC3.5 Count a play (API)", 1493, 349, "500/Internal Server Error", 349, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["TC5.2 Submit playlist details", 1194, 327, "500/Internal Server Error", 268, "422", 59, "", "", "", "", "", ""], "isController": false}, {"data": ["TC2.2 Search by artist", 1511, 330, "500/Internal Server Error", 330, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["TC5.3 Review step", 1186, 346, "500/Internal Server Error", 296, "Test failed: text expected to contain /id=&quot;review-summary&quot;/", 50, "", "", "", "", "", ""], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
