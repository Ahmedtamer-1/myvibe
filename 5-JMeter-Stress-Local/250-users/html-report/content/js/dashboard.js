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

    var data = {"OkPercent": 76.67097356385487, "KoPercent": 23.32902643614512};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.47447650690129, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.5367892976588629, 500, 1500, "TC4.1 Open playlists page-1"], "isController": false}, {"data": [0.5380622837370242, 500, 1500, "TC2.2 Search by artist-1"], "isController": false}, {"data": [0.5190311418685121, 500, 1500, "TC2.2 Search by artist-0"], "isController": false}, {"data": [0.4041188386225523, 500, 1500, "TC4.2 Add song to playlist (API)"], "isController": false}, {"data": [0.44871794871794873, 500, 1500, "TC1.5 Log out-2"], "isController": false}, {"data": [0.5434782608695652, 500, 1500, "TC4.1 Open playlists page-0"], "isController": false}, {"data": [0.5314861460957179, 500, 1500, "TC4.3 View playlist with the song-0"], "isController": false}, {"data": [0.5277078085642317, 500, 1500, "TC4.3 View playlist with the song-1"], "isController": false}, {"data": [0.4155799588194921, 500, 1500, "TC4.5 Like / unlike a song (API)"], "isController": false}, {"data": [0.43316195372750643, 500, 1500, "TC3.2 Stream full song"], "isController": false}, {"data": [0.4322033898305085, 500, 1500, "TC3.4 Stream video (HTTP Range)"], "isController": false}, {"data": [0.4313863476425053, 500, 1500, "TC2.4 Search + filter + sort"], "isController": false}, {"data": [0.4403318442884493, 500, 1500, "TC3.1 Open song page"], "isController": false}, {"data": [0.9166666666666666, 500, 1500, "[setup] POST login-0"], "isController": false}, {"data": [0.8840579710144928, 500, 1500, "[setup] POST login-1"], "isController": false}, {"data": [0.3798634812286689, 500, 1500, "TC4.4 Remove song from playlist (API)"], "isController": false}, {"data": [0.5235109717868338, 500, 1500, "TC3.1 Open song page-1"], "isController": false}, {"data": [0.5250783699059561, 500, 1500, "TC3.1 Open song page-0"], "isController": false}, {"data": [0.77, 500, 1500, "[setup] Confirm playlist"], "isController": false}, {"data": [0.5275974025974026, 500, 1500, "TC5.5 Confirmation page-0"], "isController": false}, {"data": [0.5032467532467533, 500, 1500, "TC5.5 Confirmation page-1"], "isController": false}, {"data": [0.4386729222520107, 500, 1500, "TC4.1 Open playlists page"], "isController": false}, {"data": [0.4171035386631717, 500, 1500, "TC3.5 Count a play (API)"], "isController": false}, {"data": [0.4251313485113835, 500, 1500, "TC5.3 Review step"], "isController": false}, {"data": [0.74, 500, 1500, "[setup] Save playlist details"], "isController": false}, {"data": [0.5424403183023873, 500, 1500, "TC5.4 Confirm and save"], "isController": false}, {"data": [0.3126463700234192, 500, 1500, "TC1.3 Valid login"], "isController": false}, {"data": [0.4057777777777778, 500, 1500, "TC5.5 Confirmation page"], "isController": false}, {"data": [0.44157223796033995, 500, 1500, "TC2.5 Search API (JSON)"], "isController": false}, {"data": [0.4343042071197411, 500, 1500, "TC3.3 Seek inside song (HTTP Range)"], "isController": false}, {"data": [0.5297202797202797, 500, 1500, "TC2.3 Filter by genre-0"], "isController": false}, {"data": [0.527972027972028, 500, 1500, "TC2.3 Filter by genre-1"], "isController": false}, {"data": [0.5369718309859155, 500, 1500, "TC2.4 Search + filter + sort-1"], "isController": false}, {"data": [0.5140845070422535, 500, 1500, "TC2.4 Search + filter + sort-0"], "isController": false}, {"data": [1.0, 500, 1500, "Health check"], "isController": false}, {"data": [0.49524940617577196, 500, 1500, "TC1.4 Open home dashboard (authenticated)"], "isController": false}, {"data": [0.4410739191073919, 500, 1500, "TC2.3 Filter by genre"], "isController": false}, {"data": [0.44038594073053067, 500, 1500, "TC2.1 Open library"], "isController": false}, {"data": [0.5225, 500, 1500, "[setup] POST login"], "isController": false}, {"data": [0.36616362192216045, 500, 1500, "TC1.5 Log out"], "isController": false}, {"data": [0.5037174721189591, 500, 1500, "TC5.3 Review step-1"], "isController": false}, {"data": [0.5204460966542751, 500, 1500, "TC5.3 Review step-0"], "isController": false}, {"data": [0.6017110266159695, 500, 1500, "TC1.3 Valid login-1"], "isController": false}, {"data": [0.38485054347826086, 500, 1500, "TC4.3 View playlist with the song"], "isController": false}, {"data": [0.5535714285714286, 500, 1500, "TC5.1 Open new-playlist form-1"], "isController": false}, {"data": [0.606120826709062, 500, 1500, "TC1.5 Log out-1"], "isController": false}, {"data": [0.5334821428571429, 500, 1500, "TC5.1 Open new-playlist form-0"], "isController": false}, {"data": [0.6100953895071543, 500, 1500, "TC1.5 Log out-0"], "isController": false}, {"data": [0.3683737646001797, 500, 1500, "[cleanup] Delete the test playlist"], "isController": false}, {"data": [0.5046583850931677, 500, 1500, "TC1.2 Invalid login is rejected"], "isController": false}, {"data": [0.4545847750865052, 500, 1500, "TC5.1 Open new-playlist form"], "isController": false}, {"data": [0.5340136054421769, 500, 1500, "TC2.1 Open library-1"], "isController": false}, {"data": [0.5408163265306123, 500, 1500, "TC2.1 Open library-0"], "isController": false}, {"data": [0.78, 500, 1500, "[setup] GET login page"], "isController": false}, {"data": [0.6173416407061267, 500, 1500, "[cleanup] Delete the test playlist-1"], "isController": false}, {"data": [0.6313603322949117, 500, 1500, "[cleanup] Delete the test playlist-0"], "isController": false}, {"data": [0.6196911196911197, 500, 1500, "TC1.1 Open login page"], "isController": false}, {"data": [0.6102661596958175, 500, 1500, "TC1.3 Valid login-0"], "isController": false}, {"data": [0.4295652173913043, 500, 1500, "TC5.2 Submit playlist details"], "isController": false}, {"data": [0.44282744282744285, 500, 1500, "TC2.2 Search by artist"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 48759, 11375, 23.32902643614512, 773.139748559238, 3, 4489, 868.0, 1546.0, 1868.0, 2512.980000000003, 269.0329842527505, 9191.94616721176, 79.55983098708604], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["TC4.1 Open playlists page-1", 299, 0, 0.0, 758.2976588628762, 7, 1944, 700.0, 1089.0, 1259.0, 1595.0, 2.146215411118688, 6.801302354376772, 0.4296622649212217], "isController": false}, {"data": ["TC2.2 Search by artist-1", 289, 0, 0.0, 773.4359861591698, 298, 1732, 710.0, 1148.0, 1214.5, 1569.700000000002, 2.073691385929035, 6.553188793814803, 0.4151432950346213], "isController": false}, {"data": ["TC2.2 Search by artist-0", 289, 0, 0.0, 792.5328719723185, 397, 2184, 708.0, 1167.0, 1319.0, 1679.5, 2.062959526018988, 0.6769085944749803, 0.43112630719537437], "isController": false}, {"data": ["TC4.2 Add song to playlist (API)", 1481, 583, 39.36529372045915, 682.4010803511142, 15, 2088, 685.0, 1094.3999999999999, 1255.199999999999, 1593.9000000000003, 8.267830824885, 3.032878374681792, 3.4063565055435223], "isController": false}, {"data": ["TC1.5 Log out-2", 39, 13, 33.333333333333336, 802.3333333333334, 18, 1637, 869.0, 1483.0, 1607.0, 1637.0, 0.2995253674945855, 29.410202030820393, 0.05996357454725589], "isController": false}, {"data": ["TC4.1 Open playlists page-0", 299, 0, 0.0, 766.3411371237453, 374, 1742, 730.0, 1080.0, 1174.0, 1506.0, 2.1325611417404264, 0.6997466246335775, 0.43525906115600504], "isController": false}, {"data": ["TC4.3 View playlist with the song-0", 397, 0, 0.0, 769.1435768261961, 346, 2225, 710.0, 1120.8, 1304.3999999999999, 1691.08, 2.9055725514879165, 0.9563070868158732, 0.6270815760535445], "isController": false}, {"data": ["TC4.3 View playlist with the song-1", 397, 8, 2.0151133501259446, 763.52644836272, 182, 2008, 711.0, 1098.1999999999998, 1263.1999999999998, 1733.5999999999995, 2.913333822558157, 89.4142832244808, 0.5861596577566596], "isController": false}, {"data": ["TC4.5 Like / unlike a song (API)", 1457, 520, 35.68977350720659, 687.7268359643112, 13, 2268, 684.0, 1106.2, 1241.1999999999998, 1588.9400000000005, 8.160224924250485, 2.8781161788920686, 3.1444011867890604], "isController": false}, {"data": ["TC3.2 Stream full song", 1556, 512, 32.904884318766065, 689.7236503856033, 11, 2093, 685.0, 1114.6, 1256.4499999999996, 1641.540000000005, 8.65935778284824, 1658.8105187232177, 1.7843012618954868], "isController": false}, {"data": ["TC3.4 Stream video (HTTP Range)", 1534, 516, 33.63754889178618, 684.7783572359846, 10, 2232, 697.0, 1082.5, 1214.5, 1550.1000000000013, 8.542629615191847, 838.1574190253104, 1.9270971104583172], "isController": false}, {"data": ["TC2.4 Search + filter + sort", 1421, 495, 34.834623504574246, 832.7558057705837, 10, 3497, 746.0, 1539.6, 1869.799999999997, 2447.1799999999994, 7.924601957449182, 161.87194257486826, 2.1357045823690153], "isController": false}, {"data": ["TC3.1 Open song page", 1567, 512, 32.67389917038928, 839.4473516273135, 12, 3364, 744.0, 1542.0, 1887.599999999999, 2511.64, 8.687697510672507, 203.94627731364693, 2.1272354223263292], "isController": false}, {"data": ["[setup] POST login-0", 138, 0, 0.0, 299.8550724637681, 71, 1307, 171.0, 894.5, 979.7999999999997, 1271.5099999999986, 2.2613312358666797, 0.9252908084259168, 0.8987908330056041], "isController": false}, {"data": ["[setup] POST login-1", 138, 9, 6.521739130434782, 245.63768115942028, 18, 1424, 99.0, 834.3000000000001, 1037.1499999999999, 1319.089999999996, 2.2299426355336514, 249.62962109659045, 0.4464240627777329], "isController": false}, {"data": ["TC4.4 Remove song from playlist (API)", 1465, 648, 44.232081911262796, 677.5897610921502, 11, 2164, 683.0, 1077.0, 1226.0, 1594.7199999999993, 8.217825669907052, 3.1232404772789746, 3.410472153350798], "isController": false}, {"data": ["TC3.1 Open song page-1", 319, 0, 0.0, 777.9843260188089, 365, 2098, 693.0, 1141.0, 1353.0, 1769.2000000000016, 2.246257411241145, 7.0985243972425245, 0.44969020439886204], "isController": false}, {"data": ["TC3.1 Open song page-0", 319, 0, 0.0, 808.3166144200627, 372, 1856, 736.0, 1185.0, 1349.0, 1648.8000000000002, 2.2520614480966903, 0.7389576626567266, 0.45964926040254717], "isController": false}, {"data": ["[setup] Confirm playlist", 50, 1, 2.0, 450.96000000000004, 14, 1140, 238.5, 1069.5, 1134.35, 1140.0, 0.7891040512601992, 0.26826455305146535, 0.26994448159809353], "isController": false}, {"data": ["TC5.5 Confirmation page-0", 308, 0, 0.0, 819.4772727272726, 382, 1792, 780.5, 1145.7000000000003, 1241.2, 1547.5500000000002, 2.14110433712661, 0.7050752601650319, 0.4746393403591216], "isController": false}, {"data": ["TC5.5 Confirmation page-1", 308, 27, 8.766233766233766, 791.2792207792214, 7, 1692, 755.5, 1142.3000000000002, 1258.65, 1626.8800000000017, 2.149367053273598, 58.748148526148306, 0.43282835419894206], "isController": false}, {"data": ["TC4.1 Open playlists page", 1492, 493, 33.042895442359246, 829.6306970509384, 11, 3075, 770.5, 1511.6000000000004, 1792.6999999999998, 2369.1799999999953, 8.328681478173495, 632.87899063756, 2.03404002281735], "isController": false}, {"data": ["TC3.5 Count a play (API)", 1526, 542, 35.51769331585845, 686.1035386631713, 18, 2028, 681.0, 1095.3, 1249.8999999999965, 1592.6800000000003, 8.500635040887719, 2.7963591598381203, 3.2793364344960896], "isController": false}, {"data": ["TC5.3 Review step", 1142, 426, 37.3029772329247, 854.6488616462346, 10, 3550, 753.0, 1669.1000000000001, 1958.6999999999998, 2575.8499999999995, 6.355602056944414, 41.89800631768828, 1.6360373019439682], "isController": false}, {"data": ["[setup] Save playlist details", 50, 5, 10.0, 442.93999999999994, 9, 1334, 257.5, 1149.0, 1185.45, 1334.0, 0.7970159722000829, 0.45495290631874263, 0.3057147788679185], "isController": false}, {"data": ["TC5.4 Confirm and save", 1131, 161, 14.235190097259062, 668.8505747126428, 5, 2002, 674.0, 1092.0, 1245.799999999999, 1567.2400000000027, 6.312475930546021, 2.2274273869921695, 2.2302180483230916], "isController": false}, {"data": ["TC1.3 Valid login", 1281, 302, 23.575331772053083, 1250.1163153786108, 93, 3352, 1306.0, 1983.0, 2224.7999999999984, 2718.36, 7.112833639649744, 776.58674149382, 3.9952591086331255], "isController": false}, {"data": ["TC5.5 Confirmation page", 1125, 464, 41.24444444444445, 875.9324444444443, 6, 2990, 749.0, 1710.0, 2064.4, 2562.5, 6.279443613387216, 79.99025639665989, 1.7183163259254504], "isController": false}, {"data": ["TC2.5 Search API (JSON)", 1412, 469, 33.21529745042493, 664.3441926345605, 8, 2314, 674.0, 1051.0, 1179.7499999999995, 1597.189999999996, 7.884876338111538, 10.526492706349783, 1.709416549864025], "isController": false}, {"data": ["TC3.3 Seek inside song (HTTP Range)", 1545, 520, 33.65695792880259, 672.2433656957935, 9, 2147, 682.0, 1055.4, 1206.0999999999995, 1529.7999999999993, 8.590778674851538, 367.750113249191, 1.99668488731901], "isController": false}, {"data": ["TC2.3 Filter by genre-0", 286, 0, 0.0, 788.7972027972029, 386, 2211, 745.5, 1080.2, 1258.8999999999999, 1644.9499999999994, 2.072178468181917, 0.6799335598721915, 0.4411473692027909], "isController": false}, {"data": ["TC2.3 Filter by genre-1", 286, 0, 0.0, 771.4545454545455, 299, 1887, 718.5, 1082.6, 1224.5499999999997, 1658.0999999999997, 2.0764813080380153, 6.56200538360451, 0.4157018243630793], "isController": false}, {"data": ["TC2.4 Search + filter + sort-1", 284, 0, 0.0, 763.68661971831, 6, 1554, 698.0, 1123.5, 1255.25, 1487.6, 2.075886820311529, 6.560126709500106, 0.41558281070689795], "isController": false}, {"data": ["TC2.4 Search + filter + sort-0", 284, 0, 0.0, 820.0387323943664, 392, 2146, 746.0, 1204.0, 1437.25, 2072.0999999999995, 2.067800559179869, 0.6784970584808947, 0.47454407363991147], "isController": false}, {"data": ["Health check", 1, 0, 0.0, 52.0, 52, 52, 52.0, 52.0, 52.0, 52.0, 19.230769230769234, 8.244441105769232, 3.0611478365384617], "isController": false}, {"data": ["TC1.4 Open home dashboard (authenticated)", 1263, 303, 23.990498812351543, 672.2755344418055, 14, 2113, 678.0, 1085.0, 1205.1999999999996, 1588.1199999999958, 7.0553929345518736, 767.1190459211533, 1.4124565933429043], "isController": false}, {"data": ["TC2.3 Filter by genre", 1434, 479, 33.40306834030683, 819.8849372384934, 5, 3430, 749.0, 1493.0, 1793.5, 2419.3500000000035, 7.980632774021204, 166.26289474462254, 2.0164628377438296], "isController": false}, {"data": ["TC2.1 Open library", 1451, 492, 33.90764989662302, 824.3094417643003, 12, 2928, 759.0, 1525.0, 1842.5999999999988, 2373.36, 8.049885992310722, 950.1030962553606, 1.9538022240514614], "isController": false}, {"data": ["[setup] POST login", 200, 71, 35.5, 644.955, 93, 2640, 579.5, 1419.1000000000004, 1921.749999999999, 2166.5800000000004, 3.2273680813296757, 250.78873535077457, 1.7220719198805874], "isController": false}, {"data": ["TC1.5 Log out", 1259, 291, 23.11358220810167, 1346.9388403494827, 8, 4489, 1356.0, 2182.0, 2441.0, 3300.2000000000057, 7.031162738746789, 45.15204291682955, 3.8330323547274654], "isController": false}, {"data": ["TC5.3 Review step-1", 269, 21, 7.806691449814126, 783.2230483271381, 99, 1944, 736.0, 1108.0, 1293.5, 1776.9, 1.886607192952926, 7.43716615074272, 0.38008707805574254], "isController": false}, {"data": ["TC5.3 Review step-0", 269, 0, 0.0, 820.9962825278812, 334, 2092, 792.0, 1135.0, 1244.0, 1773.7000000000035, 1.8799619814379962, 0.6192512431161243, 0.3947185800870793], "isController": false}, {"data": ["TC1.3 Valid login-1", 1052, 73, 6.93916349809886, 615.6121673003805, 17, 1731, 645.0, 985.7, 1115.0499999999997, 1547.7600000000002, 5.843795133874014, 773.9512829737668, 1.1699003930118874], "isController": false}, {"data": ["TC4.3 View playlist with the song", 1472, 636, 43.20652173913044, 885.0108695652177, 11, 3593, 803.5, 1571.0, 1892.7499999999995, 2574.579999999999, 8.242850503138667, 118.50202785776882, 2.1976333828445673], "isController": false}, {"data": ["TC5.1 Open new-playlist form-1", 224, 0, 0.0, 765.3660714285713, 203, 2113, 702.0, 1124.5, 1339.0, 1866.0, 1.5831395636471577, 5.002968386681838, 0.31693711967545635], "isController": false}, {"data": ["TC1.5 Log out-1", 1258, 30, 2.384737678855326, 655.5882352941184, 6, 2219, 669.0, 1048.1000000000001, 1192.1, 1585.1000000000008, 7.026009639819268, 21.01090998483655, 1.4065741954716307], "isController": false}, {"data": ["TC5.1 Open new-playlist form-0", 224, 0, 0.0, 779.4553571428573, 366, 1994, 738.0, 1095.5, 1215.0, 1516.5, 1.5799459714904391, 0.5184197718953004, 0.32709818941013], "isController": false}, {"data": ["TC1.5 Log out-0", 1258, 0, 0.0, 667.4077901430841, 6, 2235, 679.5, 1077.3000000000004, 1215.1499999999999, 1575.1900000000048, 7.026009639819268, 2.743618716105647, 2.3830876080011616], "isController": false}, {"data": ["[cleanup] Delete the test playlist", 1113, 193, 17.34052111410602, 1201.4645103324349, 25, 3309, 1238.0, 1921.4, 2213.0999999999985, 2829.0199999999995, 6.2391039906721755, 452.3570130885247, 3.415278140783448], "isController": false}, {"data": ["TC1.2 Invalid login is rejected", 1288, 231, 17.934782608695652, 733.3982919254665, 73, 2142, 748.0, 1121.0, 1250.1999999999998, 1617.0, 7.166305013075168, 19.34101238663551, 2.867082742168809], "isController": false}, {"data": ["TC5.1 Open new-playlist form", 1156, 369, 31.920415224913494, 808.4576124567476, 8, 3282, 738.0, 1495.3, 1793.5999999999995, 2446.810000000004, 6.436633128615735, 55.7386272286007, 1.5822751772022918], "isController": false}, {"data": ["TC2.1 Open library-1", 294, 0, 0.0, 761.1632653061225, 287, 1418, 702.5, 1094.0, 1186.25, 1369.05, 2.0673797017066433, 6.533242885471384, 0.41387972543931817], "isController": false}, {"data": ["TC2.1 Open library-0", 294, 0, 0.0, 780.3673469387753, 363, 2025, 738.0, 1134.0, 1252.75, 1542.5500000000034, 2.0712539540519788, 0.6796302036733054, 0.41870075047730426], "isController": false}, {"data": ["[setup] GET login page", 200, 4, 2.0, 414.03999999999996, 5, 1655, 224.5, 1071.8000000000002, 1217.9, 1516.5000000000005, 3.3321115590949986, 10.451376162073906, 0.5038517127053413], "isController": false}, {"data": ["[cleanup] Delete the test playlist-1", 963, 43, 4.46521287642783, 611.5379023883689, 7, 1814, 631.0, 980.2, 1145.1999999999998, 1550.4400000000005, 5.399737582846441, 450.3529713100391, 1.0974952181062227], "isController": false}, {"data": ["[cleanup] Delete the test playlist-0", 963, 0, 0.0, 627.4267912772591, 12, 2077, 639.0, 1023.6, 1203.0, 1590.3200000000002, 5.398466230155171, 1.7878609138151405, 2.0188572738446275], "isController": false}, {"data": ["TC1.1 Open login page", 1295, 4, 0.3088803088803089, 654.5745173745175, 3, 2206, 670.0, 1073.8000000000002, 1236.6000000000001, 1567.8799999999992, 7.184864624944518, 22.63758456606469, 1.1051779051542387], "isController": false}, {"data": ["TC1.3 Valid login-0", 1052, 0, 0.0, 698.5, 74, 2037, 718.5, 1106.5000000000002, 1260.0499999999997, 1608.8200000000002, 5.853549966614734, 2.3951537461050525, 2.3265574574337857], "isController": false}, {"data": ["TC5.2 Submit playlist details", 1150, 419, 36.43478260869565, 666.9739130434775, 7, 2248, 672.5, 1121.3000000000006, 1261.45, 1647.41, 6.402618949525093, 5.214861365901322, 2.797698728245014], "isController": false}, {"data": ["TC2.2 Search by artist", 1443, 490, 33.95703395703396, 824.4130284130279, 11, 3459, 754.0, 1494.6000000000001, 1862.399999999999, 2413.2399999999984, 8.05119735755574, 278.21303272751743, 2.005383636694601], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["Test failed: text expected to contain /Velvet Smoke/", 286, 2.5142857142857142, 0.5865583789659345], "isController": false}, {"data": ["Non HTTP response code: java.net.BindException/Non HTTP response message: Address already in use: getsockopt", 13, 0.11428571428571428, 0.02666174449845157], "isController": false}, {"data": ["Test failed: text expected to contain /id=&quot;result-number&quot;&gt;1&lt;/", 284, 2.4967032967032967, 0.5824565721200189], "isController": false}, {"data": ["Test failed: text expected to contain /id=&quot;playlist-form&quot;/", 224, 1.9692307692307693, 0.4594023667425501], "isController": false}, {"data": ["Test failed: text expected to contain /id=&quot;review-summary&quot;/", 248, 2.18021978021978, 0.5086240488935376], "isController": false}, {"data": ["404/Not Found", 144, 1.2659340659340659, 0.29533009290592505], "isController": false}, {"data": ["Test failed: text expected to contain /Playlist saved!/", 281, 2.4703296703296704, 0.5763038618511455], "isController": false}, {"data": ["Test failed: text expected to contain /Neon Heartbeat/", 289, 2.5406593406593405, 0.592711089234808], "isController": false}, {"data": ["Test failed: text expected to contain /id=&quot;song-title&quot;/", 319, 2.804395604395604, 0.6542381919235423], "isController": false}, {"data": ["Test failed: headers expected to contain /(?i)location: .*playlist_review\\\\.php/", 221, 1.9428571428571428, 0.45324965647367665], "isController": false}, {"data": ["419", 148, 1.3010989010989011, 0.3035337065977563], "isController": false}, {"data": ["Test failed: text expected to contain /You have been logged out./", 247, 2.1714285714285713, 0.5065731454705797], "isController": false}, {"data": ["Test failed: text expected to contain /data-song-id=&quot;4&quot;/", 49, 0.4307692307692308, 0.10049426772493283], "isController": false}, {"data": ["Test failed: text expected to contain /data-song-id=&quot;2&quot;/", 71, 0.6241758241758242, 0.14561414303000472], "isController": false}, {"data": ["Test failed: text expected to contain /data-song-id=&quot;6&quot;/", 54, 0.4747252747252747, 0.11074878483972189], "isController": false}, {"data": ["Test failed: text expected to contain /data-song-id=&quot;5&quot;/", 51, 0.44835164835164837, 0.10459607457084846], "isController": false}, {"data": ["Test failed: text expected to contain /data-song-id=&quot;3&quot;/", 53, 0.46593406593406594, 0.10869788141676408], "isController": false}, {"data": ["Test failed: text expected to contain /data-song-id=&quot;1&quot;/", 51, 0.44835164835164837, 0.10459607457084846], "isController": false}, {"data": ["Test failed: text expected to contain /data-song-id=&quot;8&quot;/", 57, 0.5010989010989011, 0.11690149510859534], "isController": false}, {"data": ["Test failed: text expected to contain /data-song-id=&quot;7&quot;/", 49, 0.4307692307692308, 0.10049426772493283], "isController": false}, {"data": ["Test failed: text expected to contain /Recently added/", 227, 1.9956043956043956, 0.4655550770114235], "isController": false}, {"data": ["Assertion failed", 57, 0.5010989010989011, 0.11690149510859534], "isController": false}, {"data": ["422", 48, 0.421978021978022, 0.09844336430197502], "isController": false}, {"data": ["Test failed: text expected to contain /id=&quot;song-list&quot;/", 294, 2.5846153846153848, 0.602965606349597], "isController": false}, {"data": ["500/Internal Server Error", 4902, 43.0945054945055, 10.053528579339199], "isController": false}, {"data": ["401/Unauthorized", 2409, 21.178021978021977, 4.940626345905371], "isController": false}, {"data": ["Test failed: text expected to contain /id=&quot;playlist-grid&quot;/", 299, 2.6285714285714286, 0.613220123464386], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 48759, 11375, "500/Internal Server Error", 4902, "401/Unauthorized", 2409, "Test failed: text expected to contain /id=&quot;song-title&quot;/", 319, "Test failed: text expected to contain /id=&quot;playlist-grid&quot;/", 299, "Test failed: text expected to contain /id=&quot;song-list&quot;/", 294], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["TC4.2 Add song to playlist (API)", 1481, 583, "401/Unauthorized", 296, "500/Internal Server Error", 178, "404/Not Found", 73, "419", 36, "", ""], "isController": false}, {"data": ["TC1.5 Log out-2", 39, 13, "500/Internal Server Error", 13, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["TC4.3 View playlist with the song-1", 397, 8, "500/Internal Server Error", 8, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["TC4.5 Like / unlike a song (API)", 1457, 520, "401/Unauthorized", 288, "500/Internal Server Error", 198, "419", 34, "", "", "", ""], "isController": false}, {"data": ["TC3.2 Stream full song", 1556, 512, "401/Unauthorized", 314, "500/Internal Server Error", 198, "", "", "", "", "", ""], "isController": false}, {"data": ["TC3.4 Stream video (HTTP Range)", 1534, 516, "401/Unauthorized", 310, "500/Internal Server Error", 206, "", "", "", "", "", ""], "isController": false}, {"data": ["TC2.4 Search + filter + sort", 1421, 495, "Test failed: text expected to contain /id=&quot;result-number&quot;&gt;1&lt;/", 284, "500/Internal Server Error", 211, "", "", "", "", "", ""], "isController": false}, {"data": ["TC3.1 Open song page", 1567, 512, "Test failed: text expected to contain /id=&quot;song-title&quot;/", 319, "500/Internal Server Error", 193, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["[setup] POST login-1", 138, 9, "500/Internal Server Error", 9, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["TC4.4 Remove song from playlist (API)", 1465, 648, "401/Unauthorized", 291, "500/Internal Server Error", 195, "404/Not Found", 71, "Assertion failed", 57, "419", 34], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["[setup] Confirm playlist", 50, 1, "500/Internal Server Error", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["TC5.5 Confirmation page-1", 308, 27, "500/Internal Server Error", 27, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["TC4.1 Open playlists page", 1492, 493, "Test failed: text expected to contain /id=&quot;playlist-grid&quot;/", 299, "500/Internal Server Error", 194, "", "", "", "", "", ""], "isController": false}, {"data": ["TC3.5 Count a play (API)", 1526, 542, "401/Unauthorized", 307, "500/Internal Server Error", 191, "419", 44, "", "", "", ""], "isController": false}, {"data": ["TC5.3 Review step", 1142, 426, "Test failed: text expected to contain /id=&quot;review-summary&quot;/", 248, "500/Internal Server Error", 178, "", "", "", "", "", ""], "isController": false}, {"data": ["[setup] Save playlist details", 50, 5, "500/Internal Server Error", 4, "422", 1, "", "", "", "", "", ""], "isController": false}, {"data": ["TC5.4 Confirm and save", 1131, 161, "500/Internal Server Error", 159, "Non HTTP response code: java.net.BindException/Non HTTP response message: Address already in use: getsockopt", 2, "", "", "", "", "", ""], "isController": false}, {"data": ["TC1.3 Valid login", 1281, 302, "500/Internal Server Error", 298, "401/Unauthorized", 4, "", "", "", "", "", ""], "isController": false}, {"data": ["TC5.5 Confirmation page", 1125, 464, "Test failed: text expected to contain /Playlist saved!/", 281, "500/Internal Server Error", 182, "Non HTTP response code: java.net.BindException/Non HTTP response message: Address already in use: getsockopt", 1, "", "", "", ""], "isController": false}, {"data": ["TC2.5 Search API (JSON)", 1412, 469, "401/Unauthorized", 278, "500/Internal Server Error", 191, "", "", "", "", "", ""], "isController": false}, {"data": ["TC3.3 Seek inside song (HTTP Range)", 1545, 520, "401/Unauthorized", 313, "500/Internal Server Error", 207, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["TC1.4 Open home dashboard (authenticated)", 1263, 303, "Test failed: text expected to contain /Recently added/", 227, "500/Internal Server Error", 76, "", "", "", "", "", ""], "isController": false}, {"data": ["TC2.3 Filter by genre", 1434, 479, "Test failed: text expected to contain /Velvet Smoke/", 286, "500/Internal Server Error", 192, "Non HTTP response code: java.net.BindException/Non HTTP response message: Address already in use: getsockopt", 1, "", "", "", ""], "isController": false}, {"data": ["TC2.1 Open library", 1451, 492, "Test failed: text expected to contain /id=&quot;song-list&quot;/", 294, "500/Internal Server Error", 198, "", "", "", "", "", ""], "isController": false}, {"data": ["[setup] POST login", 200, 71, "500/Internal Server Error", 67, "401/Unauthorized", 4, "", "", "", "", "", ""], "isController": false}, {"data": ["TC1.5 Log out", 1259, 291, "Test failed: text expected to contain /You have been logged out./", 247, "500/Internal Server Error", 43, "Non HTTP response code: java.net.BindException/Non HTTP response message: Address already in use: getsockopt", 1, "", "", "", ""], "isController": false}, {"data": ["TC5.3 Review step-1", 269, 21, "500/Internal Server Error", 21, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["TC1.3 Valid login-1", 1052, 73, "500/Internal Server Error", 73, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["TC4.3 View playlist with the song", 1472, 636, "500/Internal Server Error", 201, "Test failed: text expected to contain /data-song-id=&quot;2&quot;/", 71, "Test failed: text expected to contain /data-song-id=&quot;8&quot;/", 57, "Test failed: text expected to contain /data-song-id=&quot;6&quot;/", 54, "Test failed: text expected to contain /data-song-id=&quot;3&quot;/", 53], "isController": false}, {"data": [], "isController": false}, {"data": ["TC1.5 Log out-1", 1258, 30, "500/Internal Server Error", 30, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["[cleanup] Delete the test playlist", 1113, 193, "500/Internal Server Error", 193, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["TC1.2 Invalid login is rejected", 1288, 231, "500/Internal Server Error", 227, "401/Unauthorized", 4, "", "", "", "", "", ""], "isController": false}, {"data": ["TC5.1 Open new-playlist form", 1156, 369, "Test failed: text expected to contain /id=&quot;playlist-form&quot;/", 224, "500/Internal Server Error", 145, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["[setup] GET login page", 200, 4, "Non HTTP response code: java.net.BindException/Non HTTP response message: Address already in use: getsockopt", 4, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["[cleanup] Delete the test playlist-1", 963, 43, "500/Internal Server Error", 43, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["TC1.1 Open login page", 1295, 4, "Non HTTP response code: java.net.BindException/Non HTTP response message: Address already in use: getsockopt", 4, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["TC5.2 Submit playlist details", 1150, 419, "Test failed: headers expected to contain /(?i)location: .*playlist_review\\\\.php/", 221, "500/Internal Server Error", 151, "422", 47, "", "", "", ""], "isController": false}, {"data": ["TC2.2 Search by artist", 1443, 490, "Test failed: text expected to contain /Neon Heartbeat/", 289, "500/Internal Server Error", 201, "", "", "", "", "", ""], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
