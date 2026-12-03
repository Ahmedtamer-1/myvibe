package com.myvibe.tests;

import com.myvibe.pages.LibraryPage;
import com.myvibe.pages.PlaylistPage;
import com.myvibe.utils.TestData;
import org.testng.Assert;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.Test;

/** Scenario 3 – Add to and remove from a playlist (the "cart"). */
public class PlaylistCartTests extends BaseTest {
    private String playlistName;
    private int playlistId;

    @BeforeMethod(alwaysRun = true)
    public void createEmptyPlaylist() {
        loginAsDemoUser();
        playlistName = TestData.uniqueName("Cart");
        playlistId = createPlaylist(playlistName).id();
    }

    @Test(priority = 1, description = "TC3.1 Adding a song from the library puts it in the playlist")
    public void addOneSong() {
        String toast = new LibraryPage(driver).open().addSongToPlaylist(TestData.SONG_VELVET, playlistName);
        Assert.assertEquals(toast, "Added to " + playlistName);
        PlaylistPage pl = new PlaylistPage(driver).open(playlistId);
        Assert.assertEquals(pl.songCount(), 1);
        Assert.assertTrue(pl.titles().contains(TestData.SONG_VELVET));
    }

    @Test(priority = 2, description = "TC3.2 Adding several songs updates the playlist count")
    public void addSeveralSongs() {
        LibraryPage lib = new LibraryPage(driver).open();
        lib.addSongToPlaylist(TestData.SONG_VELVET, playlistName);
        lib.addSongToPlaylist(TestData.SONG_MIDNIGHT, playlistName);
        lib.addSongToPlaylist(TestData.SONG_RAINY, playlistName);
        PlaylistPage pl = new PlaylistPage(driver).open(playlistId);
        Assert.assertEquals(pl.songCount(), 3);
        Assert.assertEquals(pl.titles().size(), 3);
    }

    @Test(priority = 3, description = "TC3.3 Adding the same song twice does not create a duplicate")
    public void duplicateIsNotAdded() {
        LibraryPage lib = new LibraryPage(driver).open();
        lib.addSongToPlaylist(TestData.SONG_NEON, playlistName);
        String second = lib.addSongToPlaylist(TestData.SONG_NEON, playlistName);
        Assert.assertTrue(second.contains("already in"), "Second add should say it is already there: " + second);
        Assert.assertEquals(new PlaylistPage(driver).open(playlistId).songCount(), 1);
    }

    @Test(priority = 4, description = "TC3.4 Removing a song takes it out and lowers the count")
    public void removeOneSong() {
        LibraryPage lib = new LibraryPage(driver).open();
        lib.addSongToPlaylist(TestData.SONG_VELVET, playlistName);
        lib.addSongToPlaylist(TestData.SONG_MIDNIGHT, playlistName);
        PlaylistPage pl = new PlaylistPage(driver).open(playlistId).removeSong(TestData.SONG_VELVET);
        Assert.assertEquals(pl.songCount(), 1);
        Assert.assertFalse(pl.titles().contains(TestData.SONG_VELVET), "Removed song should be gone");
        Assert.assertEquals(new PlaylistPage(driver).open(playlistId).songCount(), 1, "Removal must be saved in the database");
    }

    @Test(priority = 5, description = "TC3.5 Removing every song shows the empty playlist state")
    public void removeAllSongsShowsEmptyState() {
        new LibraryPage(driver).open().addSongToPlaylist(TestData.SONG_RAINY, playlistName);
        PlaylistPage pl = new PlaylistPage(driver).open(playlistId).removeSong(TestData.SONG_RAINY);
        Assert.assertEquals(pl.songCount(), 0);
        Assert.assertTrue(pl.isEmptyStateShown(), "Empty message should appear");
        Assert.assertFalse(pl.isPlayAllEnabled(), "Play all should be disabled for an empty playlist");
    }
}
