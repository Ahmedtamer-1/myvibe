package com.myvibe.tests;

import com.myvibe.pages.ConfirmationPage;
import com.myvibe.pages.PlaylistPage;
import com.myvibe.pages.PlaylistsPage;
import com.myvibe.utils.TestData;
import org.testng.Assert;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.Test;

/** Scenario 5 – Verify the confirmation ("order confirmation") and playback. */
public class ConfirmationTests extends BaseTest {
    private String name;
    private ConfirmationPage confirmation;

    @BeforeMethod(alwaysRun = true)
    public void completeFlow() {
        loginAsDemoUser();
        name = TestData.uniqueName("Confirm");
        confirmation = new PlaylistsPage(driver).open().clickNewPlaylist()
                .enterName(name).selectSong(TestData.SONG_MIDNIGHT).selectSong(TestData.SONG_RAINY)
                .continueToReview().confirmAndSave();
    }

    @Test(priority = 1, description = "TC5.1 Confirmation shows the playlist name and the number of songs")
    public void showsNameAndCount() {
        Assert.assertEquals(confirmation.name(), name);
        Assert.assertEquals(confirmation.songCount(), 2);
    }

    @Test(priority = 2, description = "TC5.2 Confirmation shows a reference number in the format PL-000000 that matches the id")
    public void showsReferenceNumber() {
        String ref = confirmation.reference();
        Assert.assertTrue(ref.matches("PL-\\d{6}"), "Reference format is wrong: " + ref);
        Assert.assertEquals(Integer.parseInt(ref.substring(3)), confirmation.playlistIdFromUrl(), "Reference should match the saved id");
    }

    @Test(priority = 3, description = "TC5.3 'Open playlist' shows the saved playlist with the same songs")
    public void openPlaylistMatches() {
        PlaylistPage pl = confirmation.openPlaylist();
        Assert.assertEquals(pl.name(), name);
        Assert.assertEquals(pl.songCount(), 2);
        Assert.assertTrue(pl.titles().containsAll(java.util.List.of(TestData.SONG_MIDNIGHT, TestData.SONG_RAINY)));
    }

    @Test(priority = 4, description = "TC5.4 The new playlist appears in the playlists list")
    public void appearsInPlaylists() {
        PlaylistsPage list = confirmation.goToAllPlaylists();
        Assert.assertTrue(list.playlistNames().contains(name), "Playlist list should contain " + name);
    }

    @Test(priority = 5, description = "TC5.5 'Play now' starts the first song in the player")
    public void playNowStartsPlayback() {
        confirmation.playNow();
        Assert.assertTrue(confirmation.player().waitForTitle(TestData.SONG_MIDNIGHT).waitUntilPlaying(), "Audio should be playing");
        Assert.assertEquals(confirmation.player().title(), TestData.SONG_MIDNIGHT);
    }
}
