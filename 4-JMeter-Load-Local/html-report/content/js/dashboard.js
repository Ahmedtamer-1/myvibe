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

    var data = {"OkPercent": 100.0, "KoPercent": 0.0};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [1.0, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 1500, "[setup] Save playlist details"], "isController": false}, {"data": [1.0, 500, 1500, "TC5.4 Confirm and save"], "isController": false}, {"data": [1.0, 500, 1500, "TC1.3 Valid login"], "isController": false}, {"data": [1.0, 500, 1500, "TC5.5 Confirmation page"], "isController": false}, {"data": [1.0, 500, 1500, "TC4.2 Add song to playlist (API)"], "isController": false}, {"data": [1.0, 500, 1500, "TC2.5 Search API (JSON)"], "isController": false}, {"data": [1.0, 500, 1500, "TC3.3 Seek inside song (HTTP Range)"], "isController": false}, {"data": [1.0, 500, 1500, "Health check"], "isController": false}, {"data": [1.0, 500, 1500, "TC1.4 Open home dashboard (authenticated)"], "isController": false}, {"data": [1.0, 500, 1500, "TC2.3 Filter by genre"], "isController": false}, {"data": [1.0, 500, 1500, "TC4.5 Like / unlike a song (API)"], "isController": false}, {"data": [1.0, 500, 1500, "TC2.1 Open library"], "isController": false}, {"data": [1.0, 500, 1500, "[setup] POST login"], "isController": false}, {"data": [1.0, 500, 1500, "TC1.5 Log out"], "isController": false}, {"data": [1.0, 500, 1500, "TC3.2 Stream full song"], "isController": false}, {"data": [1.0, 500, 1500, "TC3.4 Stream video (HTTP Range)"], "isController": false}, {"data": [1.0, 500, 1500, "TC1.3 Valid login-1"], "isController": false}, {"data": [1.0, 500, 1500, "TC4.3 View playlist with the song"], "isController": false}, {"data": [1.0, 500, 1500, "TC1.5 Log out-1"], "isController": false}, {"data": [1.0, 500, 1500, "TC2.4 Search + filter + sort"], "isController": false}, {"data": [1.0, 500, 1500, "TC3.1 Open song page"], "isController": false}, {"data": [1.0, 500, 1500, "TC1.5 Log out-0"], "isController": false}, {"data": [1.0, 500, 1500, "[cleanup] Delete the test playlist"], "isController": false}, {"data": [1.0, 500, 1500, "TC1.2 Invalid login is rejected"], "isController": false}, {"data": [1.0, 500, 1500, "[setup] POST login-0"], "isController": false}, {"data": [1.0, 500, 1500, "[setup] POST login-1"], "isController": false}, {"data": [1.0, 500, 1500, "TC5.1 Open new-playlist form"], "isController": false}, {"data": [1.0, 500, 1500, "TC4.4 Remove song from playlist (API)"], "isController": false}, {"data": [1.0, 500, 1500, "[setup] GET login page"], "isController": false}, {"data": [1.0, 500, 1500, "[cleanup] Delete the test playlist-1"], "isController": false}, {"data": [1.0, 500, 1500, "[setup] Confirm playlist"], "isController": false}, {"data": [1.0, 500, 1500, "[cleanup] Delete the test playlist-0"], "isController": false}, {"data": [1.0, 500, 1500, "TC1.1 Open login page"], "isController": false}, {"data": [1.0, 500, 1500, "TC1.3 Valid login-0"], "isController": false}, {"data": [1.0, 500, 1500, "TC4.1 Open playlists page"], "isController": false}, {"data": [1.0, 500, 1500, "TC3.5 Count a play (API)"], "isController": false}, {"data": [1.0, 500, 1500, "TC5.2 Submit playlist details"], "isController": false}, {"data": [1.0, 500, 1500, "TC2.2 Search by artist"], "isController": false}, {"data": [1.0, 500, 1500, "TC5.3 Review step"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 16530, 0, 0.0, 24.458499697519617, 4, 217, 14.0, 69.0, 86.0, 111.0, 55.05118794668727, 1680.0370858671977, 16.546777092020076], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["[setup] Save playlist details", 20, 0, 0.0, 15.049999999999999, 7, 31, 11.5, 27.0, 30.799999999999997, 31.0, 0.33566621351727843, 0.11341846667673666, 0.1349056935283554], "isController": false}, {"data": ["TC5.4 Confirm and save", 441, 0, 0.0, 21.029478458049873, 10, 127, 15.0, 37.0, 41.0, 62.579999999999984, 1.5354778957337392, 0.5275927129648651, 0.553311858911865], "isController": false}, {"data": ["TC1.3 Valid login", 528, 0, 0.0, 100.76325757575755, 75, 184, 97.0, 118.0, 127.0, 163.0, 1.7924979885320869, 95.26148525899559, 1.07129762595863], "isController": false}, {"data": ["TC5.5 Confirmation page", 437, 0, 0.0, 14.489702517162465, 8, 68, 11.0, 28.19999999999999, 32.0, 37.620000000000005, 1.5291589975435478, 13.29046688994604, 0.3297946198622707], "isController": false}, {"data": ["TC4.2 Add song to playlist (API)", 522, 0, 0.0, 20.484674329501924, 11, 103, 15.0, 35.0, 39.0, 58.84999999999991, 1.8090828435177997, 0.6722700599821865, 0.7614401421446989], "isController": false}, {"data": ["TC2.5 Search API (JSON)", 523, 0, 0.0, 14.560229445506689, 7, 63, 10.0, 29.0, 32.799999999999955, 36.0, 1.8238756835174645, 3.3040718765693002, 0.3954105485750753], "isController": false}, {"data": ["TC3.3 Seek inside song (HTTP Range)", 531, 0, 0.0, 15.482109227871941, 7, 48, 10.0, 31.0, 33.0, 38.67999999999995, 1.8351033498411997, 118.07384698011452, 0.42651816138887255], "isController": false}, {"data": ["Health check", 1, 0, 0.0, 78.0, 78, 78, 78.0, 78.0, 78.0, 78.0, 12.82051282051282, 5.49629407051282, 2.0407652243589745], "isController": false}, {"data": ["TC1.4 Open home dashboard (authenticated)", 525, 0, 0.0, 19.281904761904745, 10, 51, 14.0, 35.0, 37.0, 40.0, 1.7936882672288028, 94.52432214598574, 0.3590879831854537], "isController": false}, {"data": ["TC2.3 Filter by genre", 530, 0, 0.0, 16.732075471698106, 8, 47, 12.0, 31.0, 34.0, 40.75999999999976, 1.825402018963516, 29.005706022664263, 0.38861097669340483], "isController": false}, {"data": ["TC4.5 Like / unlike a song (API)", 512, 0, 0.0, 20.208984374999982, 9, 55, 14.0, 36.0, 38.0, 51.48000000000002, 1.820703388926425, 0.6338505643024787, 0.7236584758721241], "isController": false}, {"data": ["TC2.1 Open library", 538, 0, 0.0, 17.301115241635692, 9, 73, 13.0, 32.0, 35.0, 38.0, 1.8351252524149975, 116.57646889965821, 0.37096770239248483], "isController": false}, {"data": ["[setup] POST login", 80, 0, 0.0, 108.41249999999998, 77, 217, 106.5, 122.9, 144.45000000000005, 217.0, 1.3445830111936536, 54.32973784307876, 0.8035984402837071], "isController": false}, {"data": ["TC1.5 Log out", 522, 0, 0.0, 14.90038314176245, 11, 40, 14.0, 18.0, 21.0, 37.0, 1.7892644135188867, 6.384738444333996, 0.9872406187872763], "isController": false}, {"data": ["TC3.2 Stream full song", 534, 0, 0.0, 17.55992509363297, 8, 68, 13.0, 32.0, 35.0, 47.59999999999991, 1.8297509277248383, 522.0883357554404, 0.3770287556151766], "isController": false}, {"data": ["TC3.4 Stream video (HTTP Range)", 525, 0, 0.0, 16.32952380952383, 7, 52, 11.0, 31.0, 33.69999999999999, 45.0, 1.8371160427470659, 271.2760181559554, 0.4144275447993869], "isController": false}, {"data": ["TC1.3 Valid login-1", 528, 0, 0.0, 23.40151515151516, 12, 105, 19.0, 37.0, 41.549999999999955, 52.970000000000255, 1.7930519237952933, 94.5572434691989, 0.35896059021292487], "isController": false}, {"data": ["TC4.3 View playlist with the song", 519, 0, 0.0, 17.167630057803468, 8, 70, 12.0, 32.0, 35.0, 44.799999999999955, 1.814901072155431, 17.113546988540595, 0.3792859662512327], "isController": false}, {"data": ["TC1.5 Log out-1", 522, 0, 0.0, 7.063218390804602, 4, 30, 7.0, 9.0, 10.0, 17.769999999999982, 1.789325746409351, 5.6528015523771975, 0.3582146269667158], "isController": false}, {"data": ["TC2.4 Search + filter + sort", 528, 0, 0.0, 16.698863636363676, 8, 40, 12.0, 32.0, 34.0, 37.710000000000036, 1.832340815391663, 29.133968856062342, 0.4205079019697664], "isController": false}, {"data": ["TC3.1 Open song page", 539, 0, 0.0, 17.26901669758812, 9, 57, 13.0, 32.0, 34.0, 37.60000000000002, 1.8388561564153565, 29.170239081151895, 0.3753134147371186], "isController": false}, {"data": ["TC1.5 Log out-0", 522, 0, 0.0, 7.655172413793102, 5, 32, 7.0, 9.699999999999989, 11.0, 26.539999999999964, 1.7893134794948788, 0.7321507303792522, 0.6290555201349183], "isController": false}, {"data": ["[cleanup] Delete the test playlist", 435, 0, 0.0, 34.933333333333344, 18, 84, 33.0, 54.0, 59.0, 74.91999999999996, 1.526562181966212, 56.11755537735915, 0.8838049299185131], "isController": false}, {"data": ["TC1.2 Invalid login is rejected", 532, 0, 0.0, 77.06015037593991, 66, 152, 73.0, 91.0, 94.0, 112.66999999999996, 1.7969269846416787, 5.731214386562229, 0.7194727184600471], "isController": false}, {"data": ["[setup] POST login-0", 80, 0, 0.0, 78.84999999999998, 64, 106, 76.0, 92.0, 98.0, 106.0, 1.3453291852350122, 0.5504813755990918, 0.5347157992096191], "isController": false}, {"data": ["[setup] POST login-1", 80, 0, 0.0, 29.137500000000006, 13, 143, 24.0, 41.900000000000006, 50.65000000000002, 143.0, 1.3465519853225834, 53.858315247807646, 0.26957339549915], "isController": false}, {"data": ["TC5.1 Open new-playlist form", 453, 0, 0.0, 15.064017660044154, 7, 41, 10.0, 31.0, 32.299999999999955, 35.0, 1.5463125736034544, 18.009105227338672, 0.3201350250038402], "isController": false}, {"data": ["TC4.4 Remove song from playlist (API)", 515, 0, 0.0, 20.65631067961164, 10, 78, 15.0, 36.0, 38.19999999999999, 64.03999999999985, 1.8152850526256423, 0.7171195204386998, 0.7693688601948524], "isController": false}, {"data": ["[setup] GET login page", 80, 0, 0.0, 9.337500000000004, 5, 33, 8.0, 12.0, 13.900000000000006, 33.0, 1.3627459330551062, 4.297174431479431, 0.21026743888936206], "isController": false}, {"data": ["[cleanup] Delete the test playlist-1", 435, 0, 0.0, 16.080459770114945, 7, 45, 11.0, 31.0, 33.0, 39.0, 1.5266693339510202, 55.61459243631858, 0.3115955964802375], "isController": false}, {"data": ["[setup] Confirm playlist", 20, 0, 0.0, 23.65, 11, 51, 20.5, 39.900000000000006, 50.44999999999999, 51.0, 0.3329781566329249, 0.11413606736148109, 0.11998919902104421], "isController": false}, {"data": ["[cleanup] Delete the test playlist-0", 435, 0, 0.0, 18.733333333333334, 9, 53, 13.0, 33.0, 38.0, 46.639999999999986, 1.5266157560783873, 0.506884137760402, 0.5722512855596187], "isController": false}, {"data": ["TC1.1 Open login page", 534, 0, 0.0, 7.653558052434451, 5, 68, 7.0, 9.0, 11.0, 24.0, 1.7909006150771025, 5.647283287191372, 0.27633036834197483], "isController": false}, {"data": ["TC1.3 Valid login-0", 528, 0, 0.0, 77.18560606060616, 62, 132, 73.0, 92.0, 96.0, 121.52000000000044, 1.7925953589434551, 0.7334936087864333, 0.7124866319238147], "isController": false}, {"data": ["TC4.1 Open playlists page", 529, 0, 0.0, 15.506616257088849, 8, 52, 11.0, 30.0, 33.0, 36.0, 1.819382441755687, 66.296172686994, 0.371338799147401], "isController": false}, {"data": ["TC3.5 Count a play (API)", 521, 0, 0.0, 27.731285988483705, 12, 117, 19.0, 46.0, 69.89999999999998, 96.33999999999992, 1.8276661650231705, 0.5695869476659545, 0.726425907387139], "isController": false}, {"data": ["TC5.2 Submit playlist details", 449, 0, 0.0, 14.385300668151446, 6, 54, 9.0, 29.0, 33.0, 38.0, 1.543411454931698, 0.5215042611390308, 0.6844672093814668], "isController": false}, {"data": ["TC2.2 Search by artist", 532, 0, 0.0, 16.635338345864675, 9, 57, 12.0, 32.0, 35.0, 38.0, 1.8223983721734842, 41.425655266971084, 0.380852784809693], "isController": false}, {"data": ["TC5.3 Review step", 445, 0, 0.0, 15.737078651685401, 7, 96, 10.0, 30.0, 32.0, 46.54000000000002, 1.5370533478403539, 13.557628166934357, 0.32272116190007427], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": []}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 16530, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
