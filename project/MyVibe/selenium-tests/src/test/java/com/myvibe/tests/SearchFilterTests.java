package com.myvibe.tests;

import com.myvibe.pages.LibraryPage;
import com.myvibe.utils.TestData;
import org.testng.Assert;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.Test;

import java.util.List;

/** Scenario 2 – Song search and filter (product search & filter). */
public class SearchFilterTests extends BaseTest {
    private LibraryPage library;

    @BeforeMethod(alwaysRun = true)
    public void openLibrary() {
        loginAsDemoUser();
        library = new LibraryPage(driver).open();
    }

    @Test(priority = 1, description = "TC2.1 Searching by song title returns that song")
    public void searchByTitle() {
        library.search("Velvet");
        Assert.assertEquals(library.resultCount(), 1);
        Assert.assertEquals(library.titles().get(0), TestData.SONG_VELVET);
    }

    @Test(priority = 2, description = "TC2.2 Searching by artist returns only that artist's songs")
    public void searchByArtist() {
        library.search(TestData.ARTIST_NOVA);
        List<String> artists = library.artists();
        Assert.assertEquals(library.resultCount(), 2, "Nova Lane has 2 songs in the demo data");
        Assert.assertTrue(artists.stream().allMatch(a -> a.equals(TestData.ARTIST_NOVA)), "All results should be by Nova Lane: " + artists);
    }

    @Test(priority = 3, description = "TC2.3 A search with no matches shows the empty state")
    public void searchWithNoResults() {
        library.search("zzqx-no-such-song");
        Assert.assertEquals(library.resultCount(), 0);
        Assert.assertTrue(library.isNoResultsShown(), "'No songs found' message should be visible");
    }

    @Test(priority = 4, description = "TC2.4 Filtering by genre shows only songs of that genre")
    public void filterByGenre() {
        library.filterByGenre("Jazz");
        List<String> genres = library.genres();
        Assert.assertFalse(genres.isEmpty(), "Jazz filter should return at least one song");
        Assert.assertTrue(genres.stream().allMatch("Jazz"::equals), "Every row should be Jazz: " + genres);
        Assert.assertEquals(library.resultCount(), genres.size(), "Counter should match the number of rows");
    }

    @Test(priority = 5, description = "TC2.5 Search + genre filter combine, and sorting A–Z orders the results")
    public void searchFilterAndSortCombined() {
        library.search("Nova").filterByGenre("Pop");
        Assert.assertEquals(library.resultCount(), 1);
        Assert.assertEquals(library.titles().get(0), TestData.SONG_NEON);

        library = new LibraryPage(driver).open().sortBy("Title A–Z");
        List<String> titles = library.titles();
        List<String> sorted = new java.util.ArrayList<>(titles);
        sorted.sort(String.CASE_INSENSITIVE_ORDER);
        Assert.assertEquals(titles, sorted, "Titles should be in alphabetical order");
    }
}
